import { click, mount, press, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, expect, test } from "bun:test"
import { useState } from "react"
import { DeleteFilesDialog } from "./delete-files-dialog"
import { FolderPicker, type PickerFolder } from "./folder-picker"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
})

let asked = 0
const folders: PickerFolder[] = [
  {
    id: "disk",
    label: "Big disk",
    disabled: true,
    folders: [
      {
        id: "films",
        label: "Films",
        folders: [
          { id: "old", label: "Old" },
          { id: "more", label: "Show more", plain: true, closed: true, onPress: () => asked++ },
        ],
      },
    ],
  },
  { id: "away", label: "Away", disabled: true, closed: true },
]

function Picker({ disabled }: { disabled?: boolean }) {
  const [chosen, setChosen] = useState<string | null>(null)
  const [open, setOpen] = useState<string[]>([])
  return (
    <>
      <FolderPicker
        label="Where to?"
        folders={folders}
        selected={chosen}
        onSelect={setChosen}
        expanded={open}
        onExpandedChange={setOpen}
        disabled={disabled}
      />
      <output>{chosen}</output>
    </>
  )
}

const line = (name: string) => {
  const found = [...document.querySelectorAll('[role="treeitem"]')].find((e) => e.textContent === name)
  if (!found) throw new Error(name)
  return found
}
const deleteButton = () => [...document.querySelectorAll("button")].find((e) => e.textContent === "Delete")!
const chosen = () => document.querySelector("output")?.textContent

test("what only holds folders opens, and a folder is chosen without opening", async () => {
  mounted = await mount(<Picker />)
  await click(line("Big disk"))
  expect(chosen()).toBe("")
  expect(line("Big disk").getAttribute("aria-expanded")).toBe("true")
  expect(document.getElementById(line("Big disk").getAttribute("aria-owns") ?? "")?.textContent).toBe("Films")
  await click(line("Films"))
  expect(chosen()).toBe("films")
  expect(line("Films").getAttribute("aria-expanded")).toBe("false")
  await click(line("Films").querySelector('[data-slot="folder-picker-toggle"]')!)
  await click(line("Old"))
  expect(chosen()).toBe("old")
  expect(line("Old").getAttribute("aria-level")).toBe("3")
  await click(line("Show more"))
  expect([asked, chosen()]).toEqual([1, "old"])
  await click(line("Away"))
  expect(chosen()).toBe("old")
  expect(line("Away").getAttribute("aria-expanded")).toBeNull()
})

test("the keys open, close and choose, and one line takes the focus", async () => {
  mounted = await mount(<Picker />)
  await press("ArrowRight", {}, line("Big disk"))
  await press("ArrowRight", {}, line("Big disk"))
  expect(document.activeElement).toBe(line("Films"))
  await press("Enter", {}, line("Films"))
  expect(chosen()).toBe("films")
  await press("ArrowDown", {}, line("Films"))
  expect(document.activeElement).toBe(line("Away"))
  expect(document.querySelectorAll('[role="treeitem"][tabindex="0"]').length).toBe(1)
  await press("Home", {}, line("Away"))
  await press("ArrowLeft", {}, line("Big disk"))
  expect(line("Big disk").getAttribute("aria-expanded")).toBe("false")
})

test("nothing is chosen while it is off", async () => {
  mounted = await mount(<Picker disabled />)
  await press("ArrowRight", {}, line("Big disk"))
  await click(line("Films"))
  expect(chosen()).toBe("")
})

test("a delete waits until the question can be answered", async () => {
  let gone = 0
  const ask = (wait: boolean) => (
    <DeleteFilesDialog open items={[{ id: "a", name: "Trip" }]} onConfirm={() => gone++} confirmDisabled={wait}>
      <p>214 files</p>
    </DeleteFilesDialog>
  )
  mounted = await mount(ask(true))
  expect(document.body.textContent).toContain("214 files")
  await click(deleteButton())
  expect(gone).toBe(0)
  await mounted.unmount()
  mounted = await mount(ask(false))
  await click(deleteButton())
  expect(gone).toBe(1)
})
