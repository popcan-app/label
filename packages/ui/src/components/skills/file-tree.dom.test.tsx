import { click, mount, press, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, expect, test } from "bun:test"
import { useState } from "react"
import { FileTree } from "./file-tree"
import type { FileTreeNode } from "./file-tree-model"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

const nodes: FileTreeNode[] = [
  { id: "conf", name: "conf", kind: "folder", children: [{ id: "conf/app.ini", name: "app.ini", kind: "file" }] },
]

function Tree({ folders }: { folders?: boolean }) {
  const [chosen, setChosen] = useState<string>()
  return (
    <>
      <FileTree label="Files" nodes={nodes} selectedId={chosen} onSelect={setChosen} selectFolders={folders} />
      <output>{chosen}</output>
    </>
  )
}
const item = (name: string) => {
  const found = document.querySelector(`[role="treeitem"][title="${name}"]`)
  if (!found) throw new Error(name)
  return found
}

test("a folder is chosen when it opens, by hand and by key", async () => {
  mounted = await mount(<Tree folders />)
  await click(item("conf"))
  expect(document.querySelector("output")?.textContent).toBe("conf")
  expect(item("conf").getAttribute("aria-selected")).toBe("true")
  await click(item("app.ini"))
  expect(document.querySelector("output")?.textContent).toBe("conf/app.ini")
  await press("Enter", {}, item("conf"))
  expect(document.querySelector("output")?.textContent).toBe("conf")
})

test("without that a folder only opens", async () => {
  mounted = await mount(<Tree />)
  await click(item("conf"))
  expect(item("app.ini")).toBeDefined()
  expect(document.querySelector("output")?.textContent).toBe("")
  expect(item("conf").hasAttribute("aria-selected")).toBe(false)
})
