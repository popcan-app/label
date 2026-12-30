import { mount, press, type Mounted } from "@popcan/storybook-kit/dom"
import { currentCompletions, startCompletion } from "@codemirror/autocomplete"
import { foldable, foldedRanges } from "@codemirror/language"
import { EditorView } from "@codemirror/view"
import { afterEach, describe, expect, test } from "bun:test"
import { act, createRef, useState } from "react"
import { CodeEditor, codeEditorLabels, type CodeEditorProps } from "./code-editor"
import type { CodeEditorHandle, CodePlace } from "./code-editor-model"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

const view = () => {
  const found = EditorView.findFromDOM(document.querySelector<HTMLElement>(".cm-editor") ?? document.body)
  if (!found) throw new Error("no editor")
  return found
}
const content = () => view().state.doc.toString()
const settled = (ms = 0) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)))

const yaml = "services:\n  web:\n    image: a\n    volumes:\n    - ./data:/data\n  db:\n    image: b\n"

function Files({ files, ...props }: Partial<CodeEditorProps> & { files: Record<string, string> }) {
  const [texts, setTexts] = useState(files)
  const [open, setOpen] = useState(Object.keys(files)[0] ?? "")
  return (
    <>
      {Object.keys(files).map((name) => (
        <button key={name} type="button" onClick={() => setOpen(name)}>
          {name}
        </button>
      ))}
      <CodeEditor
        {...props}
        ariaLabel={open}
        language="yaml"
        docId={open}
        value={texts[open] ?? ""}
        onChange={(next) => setTexts((all) => ({ ...all, [open]: next }))}
      />
    </>
  )
}
const openFile = (name: string) =>
  act(async () => [...document.querySelectorAll("button")].find((b) => b.textContent === name)?.click())

const typed = async (text: string) => {
  const at = text.length
  await act(async () =>
    view().dispatch({ changes: { from: 0, to: view().state.doc.length, insert: text }, selection: { anchor: at } }),
  )
  await press("Enter", {}, view().contentDOM)
  return content().slice(at + 1)
}

const complete = ({ text, offset }: CodePlace) => ({
  from: text.slice(0, offset).search(/\w*$/),
  options: [{ label: "image", detail: "text", info: "<b>The program</b>", apply: "image: " }],
})

describe("the text", () => {
  test("each file keeps its own undo", async () => {
    const handle = createRef<CodeEditorHandle>()
    mounted = await mount(<Files files={{ a: "one\n", b: "two\n" }} handle={handle} />)
    await act(async () => handle.current?.insert("more ", 0))
    expect(content()).toBe("more one\n")
    await openFile("b")
    expect(content()).toBe("two\n")
    await press("z", { ctrlKey: true }, view().contentDOM)
    expect(content()).toBe("two\n")
    await openFile("a")
    expect(content()).toBe("more one\n")
    await press("z", { ctrlKey: true }, view().contentDOM)
    expect(content()).toBe("one\n")
    expect(mounted.errors).toEqual([])
  })

  test("the place asked for gets the cursor, also when it is outside the text", async () => {
    const handle = createRef<CodeEditorHandle>()
    mounted = await mount(<Files files={{ a: yaml }} handle={handle} />)
    await act(async () => handle.current?.goTo(3, 5))
    expect(view().state.selection.main.head).toBe(yaml.indexOf("image"))
    await act(async () => handle.current?.goTo(999, 999))
    expect(view().state.selection.main.head).toBe(yaml.length)
    await act(async () => handle.current?.goTo(Number.NaN, -4))
    expect(view().state.selection.main.head).toBe(0)
  })

  test("nothing is put into a text that is only read", async () => {
    const handle = createRef<CodeEditorHandle>()
    mounted = await mount(<CodeEditor ariaLabel="a" value="one" handle={handle} />)
    await act(async () => handle.current?.insert("more"))
    expect(content()).toBe("one")
  })
})

describe("yaml", () => {
  test("a new line below a name goes in, below a value it does not", async () => {
    mounted = await mount(<Files files={{ a: "services:\n" }} />)
    expect(await typed("services:")).toBe("  ")
    expect(await typed("  image: a")).toBe("  ")
    expect(await typed("  - name:")).toBe("      ")
    expect(await typed("  text: |")).toBe("    ")
  })

  test("a block folds with the list below it and not with its neighbour", async () => {
    mounted = await mount(<Files files={{ a: yaml }} />)
    const { state } = view()
    const block = (line: number) => foldable(state, state.doc.line(line).from, state.doc.line(line).to)
    expect(block(2)?.to).toBe(state.doc.line(5).to)
    expect(block(4)?.to).toBe(state.doc.line(5).to)
    expect(block(3)).toBeNull()
    await press("[", { ctrlKey: true, altKey: true }, view().contentDOM)
    expect(foldedRanges(view().state).size).toBe(1)
  })
})

describe("help from the caller", () => {
  test("a choice is written as the caller says", async () => {
    mounted = await mount(<Files files={{ a: "im" }} complete={complete} />)
    await act(async () => view().dispatch({ selection: { anchor: 2 } }))
    await act(async () => {
      view().focus()
      startCompletion(view())
    })
    await settled(150)
    expect(currentCompletions(view().state).map((c) => c.label)).toEqual(["image"])
    await settled(100)
    expect(document.querySelector(".cm-completionInfo b")).toBeNull()
    await press("Enter", {}, view().contentDOM)
    expect(content()).toBe("image: ")
  })

  test("a text that is only read offers nothing", async () => {
    mounted = await mount(<CodeEditor ariaLabel="a" value="im" complete={complete} />)
    await act(async () => startCompletion(view()))
    await settled(150)
    expect(currentCompletions(view().state)).toEqual([])
  })
})

test("the search panel opens with the keyboard and speaks the words it was given", async () => {
  mounted = await mount(<Files files={{ a: yaml }} phrases={{ ...codeEditorLabels.phrases, find: "Look for" }} />)
  await press("f", { ctrlKey: true }, view().contentDOM)
  expect(document.querySelector('.cm-search [name="search"]')?.getAttribute("aria-label")).toBe("Look for")
  expect(document.querySelector('.cm-search [name="next"]')?.textContent).toBe("Next")
})
