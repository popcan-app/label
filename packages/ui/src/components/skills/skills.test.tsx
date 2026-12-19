import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ArtifactList } from "./artifact-list"
import { BottomPanel, OutputLog, ProblemList } from "./bottom-panel"
import type { CodeProblem } from "./code-model"
import { CodeView } from "./code-view"
import { CommitList } from "./commit-list"
import { EditorTabs } from "./editor-tabs"
import { FileTree } from "./file-tree"
import type { FileTreeNode } from "./file-tree-model"
import { GitPanel } from "./git-panel"
import { RunList, RunResultPill, type RunSummary } from "./run-list"
import { SkillDetail } from "./skill-detail"
import { SkillList } from "./skill-list"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>‮gnp.exe<script>alert(1)</script>"
const count = (markup: string, pattern: RegExp) => markup.match(pattern)?.length ?? 0

const nodes: FileTreeNode[] = [
  {
    id: "greenleaf",
    name: "greenleaf",
    kind: "folder",
    children: [
      { id: "greenleaf/activate-promos.ts", name: "activate-promos.ts", kind: "file", status: "modified" },
      { id: "greenleaf/budget.ts", name: "budget.ts", kind: "file", status: "untracked" },
    ],
  },
  { id: "system", name: "system", kind: "folder", children: [{ id: "system/a.ts", name: "a.ts", kind: "file" }] },
]

const runs: RunSummary[] = [
  { id: "41", label: "#41", device: "Phone 6.1″", startedText: "Today 14:02", durationMs: 72_000, result: "ok" },
  {
    id: "40",
    label: "#40",
    device: "Phone 6.1″",
    startedText: "Today 08:00",
    durationMs: 58_000,
    result: "failed",
  },
]

const problems: CodeProblem[] = [
  { id: "p1", line: 2, severity: "error", message: "Cannot find name 'promo'" },
  { id: "p2", line: 3, severity: "warning", message: "Unused variable" },
]

const runsBody = <p>runs body</p>
const outBody = <p>out</p>
const problemsBody = <p>p</p>

const panel = (props: Partial<Parameters<typeof GitPanel>[0]>) =>
  html(
    <GitPanel
      branch="main"
      ahead={1}
      changes={[
        { path: "activate-promos.ts", status: "modified" },
        { path: "budget.ts", status: "added" },
      ]}
      message="Skip promos"
      onMessageChange={noop}
      onCommit={noop}
      onPush={noop}
      {...props}
    />,
  )

describe("FileTree", () => {
  test("follows the tree pattern with one tab stop and text status markers", () => {
    const markup = html(
      <FileTree label="Skill files" nodes={nodes} defaultExpanded={["greenleaf"]} selectedId="greenleaf/budget.ts" />,
    )
    expect(markup).toContain('data-slot="file-tree"')
    expect(markup).toContain('role="tree" aria-label="Skill files"')
    expect(count(markup, /role="treeitem"/g)).toBe(4)
    expect(count(markup, /tabindex="0"/g)).toBe(1)
    expect(markup).toMatch(/data-id="greenleaf\/budget.ts"[^>]*aria-selected="true"[^>]*tabindex="0"/)
    expect(markup).toMatch(/data-id="greenleaf"[^>]*aria-level="1"[^>]*aria-expanded="true"/)
    expect(markup).toMatch(/data-id="system"[^>]*aria-expanded="false"/)
    expect(markup).toMatch(/aria-level="2" aria-posinset="2" aria-setsize="2"/)
    expect(markup).toContain('<span class="sr-only">Modified</span>')
    expect(markup).toContain('<span class="sr-only">Untracked</span>')
  })

  test("indents files inside a folder by 28px like the prototype tree", () => {
    const markup = html(<FileTree label="Skill files" nodes={nodes} defaultExpanded={["greenleaf"]} />)
    expect(markup).toMatch(
      /data-id="greenleaf\/budget.ts"[^>]*padding-inline-start:max\(0.375rem, calc\(0 \* 1.25rem \+ 1.75rem\)\)/,
    )
    expect(markup).toMatch(/data-id="greenleaf"[^>]*padding-inline-start:calc\(0 \* 1.25rem \+ 0.375rem\)/)
  })

  test("caps visible rows", () => {
    const markup = html(<FileTree label="Files" nodes={nodes} defaultExpanded={["greenleaf"]} maxRows={2} />)
    expect(count(markup, /role="treeitem"/g)).toBe(2)
    expect(markup).toContain("2 more items not shown")
  })
})

describe("EditorTabs", () => {
  test("marks the current file, labels close buttons and announces unsaved files", () => {
    const markup = html(
      <EditorTabs
        label="Open files"
        tabs={[
          { id: "a", label: "activate-promos.ts", dirty: true },
          { id: "b", label: "budget.ts" },
        ]}
        value="a"
        onValueChange={noop}
        onClose={noop}
      />,
    )
    expect(markup).toContain('<nav data-slot="editor-tabs" aria-label="Open files"')
    expect(count(markup, /aria-current="page"/g)).toBe(1)
    expect(markup).toContain('aria-label="Close activate-promos.ts"')
    expect(markup).toContain('aria-label="Close budget.ts"')
    expect(count(markup, /data-slot="editor-tab-dirty"/g)).toBe(1)
    expect(markup).toContain("unsaved")
  })

  test("renders no close buttons without onClose", () => {
    expect(html(<EditorTabs label="Open" tabs={[{ id: "a", label: "a.ts" }]} />)).not.toContain("editor-tab-close")
  })
})

describe("CodeView", () => {
  test("read-only text is a focusable region with line numbers, current line and marks", () => {
    const markup = html(
      <CodeView label="Source of a.ts" value={"one\ntwo\nthree"} currentLine={2} problems={problems} />,
    )
    expect(markup).toContain('role="region" aria-label="Source of a.ts"')
    expect(markup).toContain('tabindex="0"')
    expect(markup).toContain("1\n2\n3")
    expect(markup).toContain('data-slot="code-view-current-line"')
    expect(count(markup, /data-slot="code-view-mark"/g)).toBe(2)
    expect(markup).toContain('data-severity="error"')
    expect(markup).toContain("Line 2, error: Cannot find name")
    expect(markup).not.toContain("<textarea")
  })

  test("editable code is a labelled textarea", () => {
    const markup = html(<CodeView label="Source" value="let a = 1" onValueChange={noop} />)
    expect(markup).toContain('<textarea data-slot="code-view-input" aria-label="Source"')
    expect(markup).toContain('wrap="off"')
    expect(markup).not.toContain('role="region"')
  })

  test("caps read-only lines and ignores a current line outside the text", () => {
    const markup = html(<CodeView label="Log" value={"a\nb\nc\nd"} maxLines={2} currentLine={99} />)
    expect(markup).toContain("2 more lines not shown")
    expect(markup).not.toContain("code-view-current-line")
  })
})

describe("BottomPanel", () => {
  test("is a labelled section with three tabs and a problem count", () => {
    const markup = html(
      <BottomPanel label="Bottom panel" runs={runsBody} output={outBody} problems={problemsBody} problemCount={2} />,
    )
    expect(markup).toContain('<section data-slot="bottom-panel" aria-label="Bottom panel"')
    expect(count(markup, /role="tab"/g)).toBe(3)
    expect(markup).toContain('<span class="sr-only">2 problems</span>')
    expect(markup).toContain("runs body")
  })

  test("OutputLog keeps the last lines and labels levels with text", () => {
    const lines = Array.from({ length: 5 }, (_, index) => ({
      id: String(index),
      text: `line ${index}`,
      level: index === 4 ? ("error" as const) : undefined,
    }))
    const markup = html(<OutputLog label="Output" lines={lines} maxLines={2} live />)
    expect(markup).toContain('role="log"')
    expect(markup).toContain('aria-live="polite"')
    expect(markup).toContain("3 earlier lines not shown")
    expect(markup).not.toContain("line 2")
    expect(markup).toContain("line 4")
    expect(markup).toContain(">error<")
  })

  test("ProblemList sorts errors first and shows the empty state", () => {
    const markup = html(<ProblemList label="Problems" problems={problems.toReversed()} onSelect={noop} />)
    expect(markup.indexOf("Cannot find")).toBeLessThan(markup.indexOf("Unused"))
    expect(count(markup, /<button/g)).toBe(2)
    expect(markup).toContain("Error: ")
    expect(html(<ProblemList label="Problems" problems={[]} />)).toContain("No problems")
  })
})

describe("RunList and ArtifactList", () => {
  test("runs show durations and results as text", () => {
    const markup = html(<RunList label="Runs" runs={runs} onOpen={noop} />)
    expect(markup).toContain('aria-label="Runs"')
    expect(markup).toContain("1m 12s")
    expect(markup).toContain("Succeeded")
    expect(markup).toContain("Failed")
    expect(markup).toContain('aria-label="Open run #41"')
    expect(html(<RunList label="Runs" runs={[]} />)).toContain("No runs yet")
  })

  test("artifacts show size, kind and labelled download buttons", () => {
    const markup = html(
      <ArtifactList
        label="Artifacts"
        artifacts={[{ id: "a", name: "selectors.json", sizeBytes: 1229, savedText: "Dec 3, 22:10" }]}
        onOpen={noop}
        onDownload={noop}
      />,
    )
    expect(markup).toContain("1.2 KB")
    expect(markup).toContain(">json<")
    expect(markup).toContain('aria-label="Download selectors.json"')
    expect(html(<ArtifactList label="A" artifacts={[]} />)).toContain("No artifacts")
    expect(html(<ArtifactList label="A" artifacts={[]} loading />)).toContain('aria-busy="true"')
  })
})

describe("GitPanel and CommitList", () => {
  test("lists changes with letters and text, and enables commit with a message", () => {
    const markup = panel({})
    expect(markup).toContain('data-slot="git-panel"')
    expect(markup).toContain("1 ahead")
    expect(markup).toContain('<span class="sr-only">Modified</span>')
    expect(markup).toContain('<span aria-hidden="true">A</span>')
    expect(markup).toMatch(/<label[^>]*for="[^"]+-control"[^>]*>Commit message<\/label>/)
    expect(count(markup, /disabled=""/g)).toBe(0)
  })

  test("says why commit is disabled and shows pending state", () => {
    const empty = panel({ message: "  " })
    expect(empty).toContain("Write a commit message to commit")
    expect(empty).toMatch(/<button[^>]*disabled=""[^>]*aria-describedby=/)
    const pending = panel({ committing: true })
    expect(pending).toContain('aria-busy="true"')
    expect(panel({ changes: [], ahead: 0 })).toContain("Nothing to commit")
    expect(panel({ error: "Push rejected" })).toContain("Push rejected")
  })

  test("commits show a short hash, author, time and pushed state with paging", () => {
    const markup = html(
      <CommitList
        label="History"
        commits={[
          {
            hash: "a1c9e2f00aa",
            message: "Skip promos",
            author: "Agent",
            authorKind: "agent",
            timeText: "Today",
            pushed: false,
          },
          { hash: "7f3d2101111", message: "First version", author: "You", timeText: "Nov 28", pushed: true },
        ]}
        hasMore
        onLoadMore={noop}
      />,
    )
    expect(markup).toContain("a1c9e2f")
    expect(markup).not.toContain("a1c9e2f00aa")
    expect(count(markup, /not pushed/g)).toBe(1)
    expect(markup).toContain("Load more")
    expect(html(<CommitList label="H" commits={[]} />)).toContain("No commits yet")
  })
})

describe("SkillList and SkillDetail", () => {
  test("list marks the selected skill and shows load, error and empty states", () => {
    const markup = html(
      <SkillList
        label="Skills"
        skills={[
          { id: "a", name: "Activate promos", folder: "greenleaf", lastRun: "ok" },
          { id: "b", name: "Track parcels", folder: "parcelo" },
        ]}
        selectedId="a"
        onSelect={noop}
      />,
    )
    expect(count(markup, /aria-current="true"/g)).toBe(1)
    expect(markup).toContain("Succeeded")
    expect(html(<SkillList label="S" skills={[]} loading />)).toContain('aria-busy="true"')
    expect(html(<SkillList label="S" skills={[]} error="Could not read the skills" />)).toContain("Could not read")
    expect(html(<SkillList label="S" skills={[]} />)).toContain("No skills yet")
  })

  test("detail shows risky capabilities with text, params, output with a barcode slot and runs", () => {
    const markup = html(
      <SkillDetail
        name="Greenleaf: activate promos"
        entry="greenleaf/activate-promos.ts"
        capabilities={[
          { id: "tap", label: "Tap and type" },
          { id: "vault", label: "Reads the vault", risky: true },
        ]}
        params={[{ name: "maxPromos", type: "number", defaultValue: "20", required: true }]}
        output={{ text: '{ "done": 6 }', barcode: <svg data-testid="barcode" />, caption: "4006381333931" }}
        runs={runs}
      />,
    )
    expect(markup).toMatch(/<article data-slot="skill-detail" aria-labelledby="[^"]+"/)
    expect(markup.indexOf("Reads the vault")).toBeLessThan(markup.indexOf("Tap and type"))
    expect(markup).toContain("· risky")
    expect(markup).toContain('<th scope="row"')
    expect(markup).toContain("maxPromos")
    expect(markup).toContain('data-testid="barcode"')
    expect(markup).toContain("4006381333931")
    expect(markup).toContain("#41")
  })
})

describe("Hostile text", () => {
  test("is escaped everywhere", () => {
    const markup = html(
      <>
        <FileTree
          label={hostile}
          nodes={[{ id: hostile, name: hostile, kind: "folder", children: [{ id: "x", name: hostile, kind: "file" }] }]}
          defaultExpanded={[hostile]}
        />
        <EditorTabs label={hostile} tabs={[{ id: "a", label: hostile, dirty: true }]} onClose={noop} />
        <CodeView
          label={hostile}
          value={hostile}
          problems={[{ id: "p", line: 1, severity: "error", message: hostile }]}
        />
        <CodeView label={hostile} value={hostile} onValueChange={noop} />
        <OutputLog label={hostile} lines={[{ id: "1", text: hostile, time: hostile }]} />
        <ProblemList
          label={hostile}
          problems={[{ id: "p", line: 1, severity: "error", message: hostile, file: hostile }]}
        />
        <ArtifactList label={hostile} artifacts={[{ id: "a", name: hostile, sizeBytes: -1, description: hostile }]} />
        <GitPanel
          branch={hostile}
          changes={[{ path: hostile, status: "deleted" }]}
          message={hostile}
          onMessageChange={noop}
          onCommit={noop}
          onPush={noop}
          error={hostile}
        />
        <CommitList
          label={hostile}
          commits={[{ hash: hostile, message: hostile, author: hostile, timeText: hostile }]}
        />
        <SkillList label={hostile} skills={[{ id: "a", name: hostile, description: hostile }]} />
        <SkillDetail
          name={hostile}
          description={hostile}
          entry={hostile}
          capabilities={[{ id: "c", label: hostile, risky: true }]}
          params={[{ name: hostile, type: hostile, description: hostile }]}
          output={{ text: hostile }}
          runs={[{ ...runs[0], id: "h", label: hostile, device: hostile } as RunSummary]}
        />
      </>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain("&lt;img")
  })
})

describe("Review regressions", () => {
  test("artifact kinds named like object keys get the neutral tone", () => {
    for (const name of ["a.constructor", "a.__proto__", "a.tostring"]) {
      const markup = html(<ArtifactList label="A" artifacts={[{ id: "a", name, sizeBytes: 1 }]} />)
      expect(markup).toContain("bg-muted text-muted-foreground")
      expect(markup).not.toContain("function")
    }
  })

  test("commit button never points at a missing description", () => {
    const clean = panel({ changes: [], message: "" })
    expect(clean).not.toContain("aria-describedby")
    const described = panel({ message: "" })
    const id = described.match(/aria-describedby="([^"]+)"/)?.[1]
    expect(id).toBeDefined()
    expect(described).toContain(`id="${id}"`)
  })

  test("git panel keeps its live region in the accessibility tree when empty", () => {
    const markup = panel({})
    expect(markup).toContain('aria-live="polite"')
    expect(markup).not.toContain("empty:hidden")
  })

  test("problem locations truncate with the full text as title", () => {
    const file = "a".repeat(300)
    const markup = html(
      <ProblemList label="P" problems={[{ id: "p", file, line: 3, severity: "info", message: "m" }]} />,
    )
    expect(markup).toContain(`title="${file}:3"`)
    expect(markup).toMatch(/class="[^"]*truncate[^"]*"[^>]*title="a+:3"/)
  })

  test("params beyond the cap are counted", () => {
    const params = Array.from({ length: 5 }, (_, index) => ({ name: `p${index}`, type: "string" }))
    const markup = html(<SkillDetail name="S" entry="s.ts" capabilities={[]} params={params} runs={[]} maxParams={2} />)
    expect(count(markup, /data-slot="skill-param"/g)).toBe(2)
    expect(markup).toContain("3 more parameters")
  })

  test("run result pill passes native props through", () => {
    const markup = html(<RunResultPill result="running" className="extra" id="r1" />)
    expect(markup).toContain('data-slot="run-result"')
    expect(markup).toContain('id="r1"')
    expect(markup).toMatch(/class="[^"]*extra/)
    expect(markup).toContain("Running")
  })

  test("code keeps left-to-right layout inside right-to-left pages", () => {
    const markup = html(
      <div dir="rtl">
        <CodeView label="Code" value="a" />
      </div>,
    )
    expect(markup).toMatch(/data-slot="code-view-scroll"[^>]*><div dir="ltr"/)
  })
})
