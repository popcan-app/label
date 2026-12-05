import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { EditorState } from "@codemirror/state"
import { renderToStaticMarkup } from "react-dom/server"
import { diffLines } from "../data-display/diff"
import { CodeEditor } from "./code-editor"
import {
  acceptsEdit,
  clampDiagnostics,
  editorWritable,
  minimalChange,
  problemsToDiagnostics,
  type CodeDiagnostic,
} from "./code-editor-model"
import { editorHighlightSpec, editorThemeSpec } from "./code-editor-theme"
import { SkillReview } from "./skill-review"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const hostile = "<img src=x onerror=alert(1)>‮gnp.exe<script>alert(1)</script>"

function apply(text: string, change: { from: number; to: number; insert: string } | null) {
  return change ? text.slice(0, change.from) + change.insert + text.slice(change.to) : text
}

describe("minimalChange", () => {
  const cases: [string, string, string][] = [
    ["equal", "abc", "abc"],
    ["insert in the middle", "const a = 1", "const ab = 1"],
    ["delete at the end", "line one\nline two", "line one"],
    ["replace everything", "abc", "xyz"],
    ["from empty", "", "export default 1"],
    ["to empty", "export default 1", ""],
    ["repeated characters", "aaaa", "aaaaa"],
    ["surrogate pair edit", "a😀b", "a😁b"],
    ["crlf", "a\r\nb", "a\nb"],
  ]
  for (const [name, current, next] of cases) {
    test(name, () => {
      const change = minimalChange(current, next)
      expect(apply(current, change)).toBe(next)
      if (current === next) expect(change).toBeNull()
    })
  }

  test("keeps the untouched head and tail out of the change", () => {
    const current = "import x\n\nexport default skill()\n"
    const change = minimalChange(current, current.replace("skill()", "skill({})"))
    expect(change).toEqual({ from: 31, to: 31, insert: "{}" })
  })

  test("never splits a surrogate pair", () => {
    const change = minimalChange("😀", "😁")
    expect(change).toEqual({ from: 0, to: 2, insert: "😁" })
  })

  test("random edits round-trip", () => {
    let seed = 7
    const next = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed
    }
    const alphabet = "ab\n😀 {}"
    const word = (length: number) => Array.from({ length }, () => alphabet[next() % alphabet.length] ?? "a").join("")
    for (let run = 0; run < 300; run += 1) {
      const current = word(next() % 30)
      const target = word(next() % 30)
      expect(apply(current, minimalChange(current, target))).toBe(target)
    }
  })
})

describe("clampDiagnostics", () => {
  test("clamps ranges into the document and orders them", () => {
    const input: CodeDiagnostic[] = [
      { from: 50, to: 80, severity: "warning", message: "past the end" },
      { from: -4, to: 2, severity: "error", message: "before the start" },
      { from: 6, to: 3, severity: "info", message: "reversed" },
      { from: Number.NaN, to: Number.POSITIVE_INFINITY, severity: "error", message: "not finite" },
    ]
    expect(clampDiagnostics(input, 10)).toEqual([
      { from: 0, to: 0, severity: "error", message: "not finite" },
      { from: 0, to: 2, severity: "error", message: "before the start" },
      { from: 3, to: 6, severity: "info", message: "reversed" },
      { from: 10, to: 10, severity: "warning", message: "past the end" },
    ])
  })

  test("caps the count and the message length", () => {
    const many = Array.from({ length: 2000 }, (_, index) => ({
      from: index,
      to: index + 1,
      severity: "error" as const,
      message: "x".repeat(5000),
    }))
    const out = clampDiagnostics(many, 10_000, 100, 50)
    expect(out).toHaveLength(100)
    expect(out.every((diagnostic) => diagnostic.message.length === 51)).toBe(true)
  })

  test("drops unknown severities", () => {
    const forged = [{ from: 0, to: 1, severity: "fatal", message: "x" }] as unknown as CodeDiagnostic[]
    expect(clampDiagnostics(forged, 5)).toEqual([])
  })
})

describe("problemsToDiagnostics", () => {
  const text = "const a = 1\r\nconst bee = a.missing\nlast"

  test("maps a line to its whole range without the line break", () => {
    expect(problemsToDiagnostics(text, [{ id: "1", line: 1, severity: "info", message: "m" }])).toEqual([
      { from: 0, to: 11, severity: "info", message: "m" },
    ])
  })

  test("maps a column to the word that starts there", () => {
    const [diagnostic] = problemsToDiagnostics(text, [
      { id: "1", line: 2, column: 15, severity: "error", message: "m" },
    ])
    expect(diagnostic && text.slice(diagnostic.from, diagnostic.to)).toBe("missing")
  })

  test("maps the last line and clamps columns past its end", () => {
    const [diagnostic] = problemsToDiagnostics(text, [
      { id: "1", line: 3, column: 99, severity: "warning", message: "m" },
    ])
    expect(diagnostic).toEqual({ from: text.length, to: text.length, severity: "warning", message: "m" })
  })

  test("skips lines outside the text", () => {
    const out = problemsToDiagnostics(text, [
      { id: "1", line: 0, severity: "error", message: "m" },
      { id: "2", line: 4, severity: "error", message: "m" },
      { id: "3", line: Number.NaN, severity: "error", message: "m" },
    ])
    expect(out).toEqual([])
  })
})

describe("editing limits", () => {
  test("writable follows readOnly, then onChange, and the length cap", () => {
    expect(editorWritable(undefined, true, 10, 100)).toBe(true)
    expect(editorWritable(undefined, false, 10, 100)).toBe(false)
    expect(editorWritable(true, true, 10, 100)).toBe(false)
    expect(editorWritable(false, false, 10, 100)).toBe(true)
    expect(editorWritable(false, true, 101, 100)).toBe(false)
  })

  test("refuses edits that grow past the cap but allows shrinking", () => {
    expect(acceptsEdit(90, 100, 100)).toBe(true)
    expect(acceptsEdit(100, 101, 100)).toBe(false)
    expect(acceptsEdit(200, 150, 100)).toBe(true)
  })
})

describe("editor theme", () => {
  const rawColour = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i
  const namedColour = /:\s*"?(?:black|white|red|blue|green|gray|grey|yellow|orange|purple)\b/i

  test("uses token variables only", () => {
    const serialized =
      JSON.stringify(editorThemeSpec) + JSON.stringify(editorHighlightSpec.map(({ tag: _tag, ...style }) => style))
    expect(serialized).not.toMatch(rawColour)
    expect(serialized).not.toMatch(namedColour)
  })

  test("every colour value is a token variable or a mix of them", () => {
    const colours: string[] = []
    const walk = (spec: object) => {
      for (const [key, value] of Object.entries(spec)) {
        if (typeof value === "object" && value !== null) walk(value)
        else if (typeof value === "string" && /colou?r$/i.test(key)) colours.push(value)
      }
    }
    walk(editorThemeSpec)
    for (const rule of editorHighlightSpec) if (rule.color) colours.push(rule.color)
    expect(colours.length).toBeGreaterThan(10)
    for (const colour of colours) expect(colour).toMatch(/^(?:var\(--|color-mix\(in oklab, var\(--|inherit$)/)
  })
})

describe("CodeEditor markup", () => {
  test("renders an LTR host for the editor and the root slot", () => {
    const markup = html(<CodeEditor ariaLabel="Source" value="const a = 1" onChange={() => {}} />)
    expect(markup).toContain('data-slot="code-editor"')
    expect(markup).toContain('data-slot="code-editor-host" dir="ltr"')
    expect(markup).not.toContain("data-readonly")
  })

  test("tells a writable editor how to leave it with the keyboard", () => {
    expect(html(<CodeEditor ariaLabel="Source" value="" onChange={() => {}} />)).toContain(
      "Press Escape, then Tab to leave the editor.",
    )
    expect(html(<CodeEditor ariaLabel="Source" value="" onChange={() => {}} escapeHint="Esc, Tab" />)).toContain(
      ">Esc, Tab</p>",
    )
    expect(html(<CodeEditor ariaLabel="Source" value="" />)).not.toContain('data-slot="code-editor-hint"')
  })

  test("keeps hostile text as plain document data", () => {
    const state = EditorState.create({ doc: hostile })
    expect(state.doc.toString()).toBe(hostile)
    const change = minimalChange("", hostile)
    expect(change).toEqual({ from: 0, to: 0, insert: hostile })
    expect(
      clampDiagnostics([{ from: 0, to: 5, severity: "error", message: hostile }], hostile.length, 5)[0]?.message,
    ).toBe(hostile)
  })

  test("is read-only without onChange or with readOnly", () => {
    expect(html(<CodeEditor ariaLabel="Source" value="a" />)).toContain('data-readonly="true"')
    expect(html(<CodeEditor ariaLabel="Source" value="a" onChange={() => {}} readOnly />)).toContain(
      'data-readonly="true"',
    )
  })

  test("goes read-only with a note over the length cap", () => {
    const markup = html(<CodeEditor ariaLabel="Source" value={"x".repeat(20)} onChange={() => {}} maxLength={10} />)
    expect(markup).toContain('data-readonly="true"')
    expect(markup).toContain('data-slot="code-editor-note"')
    expect(markup).toContain("longer than 10 characters")
  })

  test("passes className and native props through", () => {
    const markup = html(<CodeEditor ariaLabel="Source" value="" className="h-40" id="editor" />)
    expect(markup).toContain('id="editor"')
    expect(markup).toContain("h-40")
  })
})

describe("SkillReview", () => {
  const lines = diffLines("a\nb", "a\nc").lines

  test("names the section and the diff", () => {
    const markup = html(<SkillReview title="Change" file="greenleaf/a.ts" lines={lines} />)
    expect(markup).toMatch(/<section[^>]*data-slot="skill-review"[^>]*aria-labelledby=/)
    expect(markup).toContain('aria-label="Changes: greenleaf/a.ts"')
    expect(markup).not.toContain('data-slot="skill-review-actions"')
    expect(markup).not.toContain('data-slot="skill-review-permissions"')
  })

  test("renders the permissions delta and actions", () => {
    const markup = html(
      <SkillReview
        title="Change"
        file="a.ts"
        lines={lines}
        permissions={{ added: [{ id: "n", label: "Send notifications" }] }}
        onApprove={() => {}}
        onReject={() => {}}
      />,
    )
    expect(markup).toContain('data-slot="permissions-delta"')
    expect(markup).toContain("Send notifications")
    expect(markup).toContain("Apply change")
    expect(markup).toContain("Discard")
  })

  test("nests heading levels from the review title down to the permission groups", () => {
    const markup = html(
      <SkillReview title="Change" file="a.ts" lines={lines} permissions={{ added: [{ id: "n", label: "Notify" }] }} />,
    )
    expect(markup).toMatch(/<h3[^>]*>Change<\/h3>/)
    expect(markup).toMatch(/<h4[^>]*>Permissions<\/h4>/)
    expect(markup).toMatch(/<h5[^>]*>.*Added.*<\/h5>/)
    const deeper = html(
      <SkillReview
        title="Change"
        file="a.ts"
        lines={lines}
        headingLevel={2}
        permissions={{ removed: [{ id: "n", label: "Notify" }] }}
      />,
    )
    expect(deeper).toMatch(/<h2[^>]*>Change<\/h2>/)
    expect(deeper).toMatch(/<h4[^>]*>.*Removed.*<\/h4>/)
  })

  test("explains a blocked approval", () => {
    const markup = html(
      <SkillReview title="Change" file="a.ts" lines={lines} onApprove={() => {}} approveDisabledReason="Fix errors" />,
    )
    const reason = /<p id="([^"]+)"[^>]*>Fix errors<\/p>/.exec(markup)?.[1]
    expect(reason).toBeDefined()
    expect(markup).toContain(`aria-describedby="${reason}"`)
    expect(markup).toMatch(/<button[^>]*disabled/)
  })

  test("escapes hostile text", () => {
    const markup = html(<SkillReview title={hostile} file={hostile} lines={diffLines("", hostile).lines} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
