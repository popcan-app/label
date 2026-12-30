import { EditorState } from "@codemirror/state"
import { ensureSyntaxTree } from "@codemirror/language"
import { highlightTree, tagHighlighter, tags } from "@lezer/highlight"
import { describe, expect, test } from "bun:test"
import { codeLanguageOf, type CodeLanguage } from "./code-editor-model"
import { foldEnd, languageExtension } from "./code-language"

const marks = tagHighlighter([
  { tag: tags.comment, class: "comment" },
  { tag: tags.string, class: "string" },
  { tag: tags.heading, class: "heading" },
  { tag: tags.atom, class: "name" },
  { tag: tags.keyword, class: "keyword" },
  { tag: tags.tagName, class: "tag" },
])

function coloured(language: CodeLanguage, doc: string): string[] {
  const state = EditorState.create({ doc, extensions: languageExtension(language) })
  const tree = ensureSyntaxTree(state, doc.length, 5000)
  const out: string[] = []
  if (tree) highlightTree(tree, marks, (from, to, kind) => out.push(`${kind}:${doc.slice(from, to)}`))
  return out
}

describe("the language of a file", () => {
  const cases: [string, string, CodeLanguage][] = [
    ["compose.yaml", "", "yaml"],
    ["files/config/app.YML", "", "yaml"],
    ["app.conf", "level = info", "ini"],
    ["site.conf", "server {\n listen 80;\n}", "nginx"],
    ["Dockerfile", "", "dockerfile"],
    ["Dockerfile.dev", "", "dockerfile"],
    [".env", "", "ini"],
    ["run", "#!/usr/bin/env bash\n", "shell"],
    ["tool", "#!/usr/bin/python3\n", "python"],
    ["README.md", "", "markdown"],
    ["constructor", "", "plain"],
    ["a.constructor", "", "plain"],
    ["", "", "plain"],
  ]
  for (const [path, text, language] of cases) {
    test(path || "no name", () => expect(codeLanguageOf(path, text)).toBe(language))
  }
})

describe("colours", () => {
  const cases: [CodeLanguage, string, string[]][] = [
    ["yaml", "image: a # note", ["name:image", "comment:# note"]],
    ["ini", "[server]\nport=1\n; note", ["heading:[server]", "name:port", "comment:; note"]],
    ["toml", 'title = "Notes" # note', ['string:"Notes"', "comment:# note"]],
    ["shell", "if true; then # note", ["keyword:if", "comment:# note"]],
    ["dockerfile", "FROM alpine\n# note", ["keyword:FROM", "comment:# note"]],
    ["xml", "<a><!-- note --></a>", ["tag:a", "comment:<!-- note -->"]],
    ["markdown", "# Notes\nsay `this`\n```\ncode\n```\n", ["heading:# Notes", "string:`this`", "string:code"]],
  ]
  for (const [language, text, wanted] of cases) {
    test(language, () => {
      const found = coloured(language, text)
      for (const mark of wanted) expect(found).toContain(mark)
    })
  }

  test("hostile markdown ends soon", () => {
    const began = performance.now()
    for (const text of ["`".repeat(20_000), "[".repeat(20_000), "**a".repeat(8000), "_a ".repeat(8000)]) {
      coloured("markdown", text)
    }
    expect(performance.now() - began).toBeLessThan(3000)
  })
})

const end = (doc: string, line: number, style: "indent" | "section") => {
  const state = EditorState.create({ doc })
  const found = foldEnd(state, state.doc.line(line).from, style)
  return found === undefined ? undefined : state.doc.lineAt(found).number
}

describe("folding", () => {
  test("a section goes to the next one, without the empty lines before it", () => {
    expect(end("[a]\nx=1\n\n[b]\ny=2", 1, "section")).toBe(2)
    expect(end("[a]\nx=1\n\n[b]\ny=2", 2, "section")).toBeUndefined()
  })

  test("an item of a list ends where the next begins", () => {
    expect(end("a:\n- b: 1\n  c: 2\n- d: 3\ne: 4", 2, "indent")).toBe(3)
    expect(end("a:\n- b: 1\n  c: 2\n- d: 3\ne: 4", 1, "indent")).toBe(4)
  })
})
