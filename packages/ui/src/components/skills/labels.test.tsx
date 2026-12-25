import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  ArtifactList,
  artifactListLabels,
  BottomPanel,
  bottomPanelLabels,
  CodeEditor,
  codeEditorLabels,
  CodeView,
  codeViewLabels,
  CommitList,
  commitListLabels,
  developFrameLabels,
  EditorTabs,
  editorTabsLabels,
  FileTree,
  fileTreeLabels,
  GitPanel,
  gitPanelLabels,
  GitStatusMark,
  gitStatusMarkLabels,
  OutputLog,
  outputLogLabels,
  ProblemList,
  problemListLabels,
  RunList,
  runListLabels,
  RunResultPill,
  runResultPillLabels,
  SkillDetail,
  skillDetailLabels,
  SkillList,
  skillListLabels,
  SkillReview,
  skillReviewLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  artifactListLabels,
  bottomPanelLabels,
  codeEditorLabels,
  codeViewLabels,
  commitListLabels,
  developFrameLabels,
  editorTabsLabels,
  fileTreeLabels,
  gitPanelLabels,
  gitStatusMarkLabels,
  outputLogLabels,
  problemListLabels,
  runListLabels,
  runResultPillLabels,
  skillDetailLabels,
  skillListLabels,
  skillReviewLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

describe("skills labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<ArtifactList label="A" artifacts={[]} />)).toContain(artifactListLabels.emptyTitle)
    expect(html(<BottomPanel label="Panel" runs={null} output={null} problems={null} />)).toContain(
      bottomPanelLabels.tabLabels.runs,
    )
    expect(html(<CodeEditor ariaLabel="Source" value="" onChange={noop} />)).toContain(codeEditorLabels.escapeHint)
    expect(html(<CodeView label="Code" value={"a\nb\nc"} maxLines={1} />)).toContain(codeViewLabels.moreLines(2))
    expect(html(<CommitList label="H" commits={[]} />)).toContain(commitListLabels.emptyTitle)
    expect(html(<EditorTabs label="Open" tabs={[{ id: "a", label: "a.ts" }]} onClose={noop} />)).toContain(
      editorTabsLabels.closeLabel("a.ts"),
    )
    expect(
      html(
        <FileTree
          label="Files"
          nodes={[{ id: "src", name: "src", kind: "folder", children: [] }]}
          defaultExpanded={[]}
        />,
      ),
    ).toContain(fileTreeLabels.countLabel(0))
    expect(
      html(<GitPanel branch="main" changes={[]} message="" onMessageChange={noop} onCommit={noop} onPush={noop} />),
    ).toContain(gitPanelLabels.upToDate)
    expect(html(<GitStatusMark status="added" />)).toContain(gitStatusMarkLabels.statusLabels.added)
    expect(html(<OutputLog label="Output" lines={[]} />)).toContain(outputLogLabels.emptyTitle)
    expect(html(<ProblemList label="Problems" problems={[]} />)).toContain(problemListLabels.emptyTitle)
    expect(html(<RunList label="Runs" runs={[]} />)).toContain(runListLabels.emptyTitle)
    expect(html(<RunResultPill result="ok" />)).toContain(runResultPillLabels.resultLabels.ok)
    expect(html(<SkillDetail name="Skill" entry="main.ts" capabilities={[]} params={[]} runs={[]} />)).toContain(
      skillDetailLabels.noParams,
    )
    expect(html(<SkillList label="S" skills={[]} />)).toContain(skillListLabels.emptyTitle)
    expect(html(<SkillReview title="Change" file="main.ts" lines={[]} onApprove={noop} onReject={noop} />)).toContain(
      skillReviewLabels.approve,
    )
  })
})
