import { click, focused, mount, press, settle, typeInto, type Mounted } from "@popcan/storybook-kit/dom"
import { sampleChatScreen, sampleSettingsScreen } from "@popcan/storybook-kit"
import { afterEach, describe, expect, mock, test } from "bun:test"
import { act as actReact } from "react"
import { DeviceA11yMirror } from "./device-a11y-mirror"
import { GridOverlay } from "./grid-overlay"
import type { MirrorNode, MirrorWindow } from "./mirror"
import { VoiceControl } from "./voice-control"

let mounted: Mounted | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

async function render(node: Parameters<typeof mount>[0]): Promise<Mounted> {
  mounted = await mount(node)
  return mounted
}

function byNode(id: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(`[data-node-id="${id}"]`)
  if (!found) throw new Error(`no node ${id}`)
  return found
}

function tabStops(): string[] {
  return [...document.querySelectorAll<HTMLElement>("[data-node-id]")]
    .filter((element) => element.tabIndex === 0)
    .map((element) => element.dataset.nodeId ?? "")
}

function replaced(nodes: readonly MirrorNode[], id: string, next: MirrorNode): MirrorNode[] {
  const out: MirrorNode[] = []
  for (const item of nodes) out.push(item.id === id ? next : item)
  return out
}

function chat(messages: MirrorNode[], composer?: string): MirrorWindow[] {
  const [window] = sampleChatScreen
  const list = window?.nodes.find((item) => item.id === "messages")
  const field = window?.nodes.find((item) => item.id === "composer")
  if (!window || !list || !field) throw new Error("no sample")
  let nodes = replaced(window.nodes, "messages", { ...list, children: messages })
  if (composer !== undefined) nodes = replaced(nodes, "composer", { ...field, value: composer })
  return [{ ...window, nodes }]
}

const messages = (sampleChatScreen[0]?.nodes.find((item) => item.id === "messages")?.children ?? []) as MirrorNode[]

describe("DeviceA11yMirror keyboard", () => {
  test("one tab stop that the arrows move, with focus reported", async () => {
    const onFocus = mock()
    await render(<DeviceA11yMirror windows={sampleChatScreen} onAct={() => {}} onFocus={onFocus} />)
    expect(tabStops()).toEqual(["back"])
    byNode("back").focus()
    await press("ArrowDown")
    expect(focused()).toBe(byNode("title"))
    expect(tabStops()).toEqual(["title"])
    expect(onFocus).toHaveBeenLastCalledWith("title")
    await press("End")
    expect(focused()).toBe(byNode("send"))
    await press("Home")
    expect(focused()).toBe(byNode("back"))
    await press("ArrowUp")
    expect(focused()).toBe(byNode("back"))
  })

  test("activation is semantic and disabled nodes do nothing", async () => {
    const onAct = mock()
    await render(<DeviceA11yMirror windows={sampleSettingsScreen} onAct={onAct} />)
    await click(byNode("dnd"))
    expect(onAct).toHaveBeenLastCalledWith("dnd", "click", undefined)
    await click(byNode("off"))
    expect(onAct).toHaveBeenCalledTimes(1)
  })

  test("the end of a scrollable list asks for more and new rows keep the cursor", async () => {
    const onNeedMore = mock()
    const view = await render(<DeviceA11yMirror windows={sampleChatScreen} onAct={() => {}} onNeedMore={onNeedMore} />)
    const last = byNode("msg-45-text")
    last.focus()
    await press("ArrowDown")
    expect(onNeedMore).toHaveBeenCalledWith("forward", "messages")
    expect(focused()).toBe(last)
    const more: MirrorNode = {
      id: "msg-46",
      role: "listitem",
      setSize: 48,
      posInSet: 46,
      children: [{ id: "msg-46-text", role: "text", name: "Mia: On my way" }],
    }
    await view.rerender(
      <DeviceA11yMirror windows={chat([...messages, more])} onAct={() => {}} onNeedMore={onNeedMore} />,
    )
    expect(focused()).toBe(last)
    await press("ArrowDown")
    expect(focused()).toBe(byNode("msg-46-text"))
  })

  test("the focused element survives updates elsewhere and a removed one hands focus on", async () => {
    const view = await render(<DeviceA11yMirror windows={sampleChatScreen} onAct={() => {}} />)
    const held = byNode("msg-43-text")
    held.focus()
    const renamed = messages.map((item) =>
      item.id === "msg-41"
        ? { ...item, children: [{ id: "msg-41-text", role: "text" as const, name: "Edited" }] }
        : item,
    )
    await view.rerender(<DeviceA11yMirror windows={chat(renamed)} onAct={() => {}} />)
    expect(focused()).toBe(held)
    expect(byNode("msg-43-text")).toBe(held)
    await view.rerender(
      <DeviceA11yMirror windows={chat(renamed.filter((item) => item.id !== "msg-43"))} onAct={() => {}} />,
    )
    await settle()
    expect(focused()).toBe(byNode("msg-44-photo"))
    expect(tabStops()).toEqual(["msg-44-photo"])
  })

  test("a text field keeps what you type and sends it on blur and Enter", async () => {
    const onAct = mock()
    const view = await render(<DeviceA11yMirror windows={sampleChatScreen} onAct={onAct} />)
    const field = byNode("composer") as HTMLInputElement
    field.focus()
    await typeInto(field, "On my way")
    await view.rerender(<DeviceA11yMirror windows={chat(messages, "On")} onAct={onAct} />)
    expect(field.value).toBe("On my way")
    await press("Enter")
    expect(onAct.mock.calls).toEqual([
      ["composer", "setText", { text: "On my way" }],
      ["composer", "commit", undefined],
    ])
    await press("ArrowUp")
    expect(focused()).not.toBe(field)
  })

  test("arrows stay with word composition and a disabled field commits nothing", async () => {
    const onAct = mock()
    const windows: MirrorWindow[] = [
      {
        id: "w",
        kind: "app",
        app: "Notes",
        nodes: [
          { id: "title", role: "heading", name: "Note" },
          { id: "name", role: "textbox", name: "Name" },
          { id: "locked", role: "textbox", name: "Locked", disabled: true },
        ],
      },
    ]
    await render(<DeviceA11yMirror windows={windows} onAct={onAct} />)
    const field = byNode("name")
    field.focus()
    await press("ArrowDown", { isComposing: true })
    expect(focused()).toBe(field)
    await press("ArrowDown")
    expect(focused()).toBe(byNode("locked"))
    await press("Enter")
    expect(onAct).not.toHaveBeenCalled()
  })

  test("a slider takes arrows, Home and End for its value", async () => {
    const onAct = mock()
    await render(<DeviceA11yMirror windows={sampleSettingsScreen} onAct={onAct} />)
    const slider = byNode("volume")
    slider.focus()
    await press("ArrowRight")
    expect(onAct).toHaveBeenLastCalledWith("volume", "setProgress", { value: 10 })
    await press("End")
    expect(onAct).toHaveBeenLastCalledWith("volume", "setProgress", { value: 15 })
    expect(focused()).toBe(slider)
    await press("ArrowDown")
    expect(focused()).toBe(byNode("advanced"))
  })

  test("Shift+F10 opens the node's actions and focus comes back", async () => {
    const onAct = mock()
    await render(<DeviceA11yMirror windows={sampleChatScreen} onAct={onAct} />)
    const text = byNode("msg-42-text")
    text.focus()
    await press("F10", { shiftKey: true })
    await settle()
    const menu = document.querySelector('[role="menu"]')
    expect(menu?.getAttribute("aria-label")).toBe("Actions for You: Yes, at the corner café.")
    const items = [...document.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent)
    expect(items).toEqual(["Long press", "Copy", "Reply", "React", "Forward"])
    const reply = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
      (item) => item.textContent === "Reply",
    )
    if (!reply) throw new Error("no Reply")
    await click(reply)
    await settle()
    expect(onAct).toHaveBeenLastCalledWith("msg-42-text", "custom", { customId: 1 })
    expect(document.querySelector('[role="menu"]')).toBeNull()
    expect(focused()).toBe(text)
  })

  test("a node without actions opens no menu", async () => {
    await render(<DeviceA11yMirror windows={sampleChatScreen} onAct={() => {}} />)
    byNode("title").focus()
    await press("F10", { shiftKey: true })
    expect(document.querySelector('[role="menu"]')).toBeNull()
  })

  test("device focus moves the cursor only while the mirror has focus", async () => {
    const outside = document.createElement("button")
    document.body.append(outside)
    const view = await render(<DeviceA11yMirror windows={sampleSettingsScreen} onAct={() => {}} />)
    outside.focus()
    await view.rerender(<DeviceA11yMirror windows={sampleSettingsScreen} focusId="email" onAct={() => {}} />)
    expect(focused()).toBe(outside)
    expect(tabStops()).toEqual(["email"])
    byNode("dnd").focus()
    await view.rerender(<DeviceA11yMirror windows={sampleSettingsScreen} focusId="volume" onAct={() => {}} />)
    expect(focused()).toBe(byNode("volume"))
  })
})

describe("GridOverlay keyboard", () => {
  test("digits zoom, Shift+Enter taps", async () => {
    const onZoom = mock()
    const onTap = mock()
    await render(<GridOverlay path={[2]} onZoom={onZoom} onTap={onTap} />)
    const cell = document.querySelector<HTMLElement>('[data-cell="5"]')
    cell?.focus()
    await press("7")
    expect(onZoom).toHaveBeenLastCalledWith([2, 7])
    await press("Enter", { shiftKey: true })
    expect(onTap).toHaveBeenLastCalledWith([2, 5])
    await press("&", { shiftKey: true, code: "Digit7" })
    expect(onTap).toHaveBeenLastCalledWith([2, 7])
  })
})

describe("GridOverlay beyond nine squares", () => {
  test("two digits pick at once, one digit waits for Enter or the delay", async () => {
    const onZoom = mock()
    const onTap = mock()
    await render(<GridOverlay rows={4} columns={4} entryDelay={30} onZoom={onZoom} onTap={onTap} />)
    document.querySelector<HTMLElement>('[data-cell="1"]')?.focus()
    await press("1")
    expect(onZoom).not.toHaveBeenCalled()
    expect(document.querySelector('[data-slot="grid-overlay-typed"]')?.textContent).toBe("1")
    expect(document.querySelectorAll("[data-typed]")).toHaveLength(8)
    await press("2")
    expect(onZoom).toHaveBeenLastCalledWith([12])
    await press("3")
    expect(onZoom).toHaveBeenLastCalledWith([3])
    await press("1")
    await press("Enter")
    expect(onZoom).toHaveBeenLastCalledWith([1])
    expect(onZoom).toHaveBeenCalledTimes(3)
    await press("1")
    await actReact(() => new Promise((resolve) => setTimeout(resolve, 60)))
    expect(onZoom).toHaveBeenCalledTimes(4)
    expect(onZoom).toHaveBeenLastCalledWith([1])
    await press("!", { shiftKey: true, code: "Digit1" })
    await press("4")
    expect(onTap).toHaveBeenLastCalledWith([14])
    await press("1")
    await press("9")
    await press("0")
    expect(onZoom).toHaveBeenCalledTimes(4)
    expect(onTap).toHaveBeenCalledTimes(1)
    await press("1")
    await press("Backspace")
    expect(document.querySelector('[data-slot="grid-overlay-typed"]')).toBeNull()
    expect(onZoom).toHaveBeenCalledTimes(4)
  })

  test("Backspace and the back button show larger squares", async () => {
    const onZoom = mock()
    const view = await render(<GridOverlay entryDelay={30} onZoom={onZoom} onTap={() => {}} />)
    expect(document.querySelector('[data-slot="grid-overlay-back"]')).toBeNull()
    await view.rerender(<GridOverlay path={[2, 5]} entryDelay={30} onZoom={onZoom} onTap={() => {}} />)
    document.querySelector<HTMLElement>('[data-cell="5"]')?.focus()
    await press("Backspace")
    expect(onZoom).toHaveBeenLastCalledWith([2])
    const back = document.querySelector<HTMLElement>('[data-slot="grid-overlay-back"]')
    expect(back?.textContent).toBe("Larger squares")
    if (back) await click(back)
    expect(onZoom).toHaveBeenCalledTimes(2)
    expect(onZoom).toHaveBeenLastCalledWith([2])
  })

  test("leaving the first level from the back button keeps focus on the square it showed", async () => {
    let path: number[] = [4]
    const view = await render(<GridOverlay path={path} onZoom={(next) => (path = next)} onTap={() => {}} />)
    const back = document.querySelector<HTMLElement>('[data-slot="grid-overlay-back"]')
    if (!back) throw new Error("no back button")
    back.focus()
    await press("Backspace")
    expect(path).toEqual([])
    await view.rerender(<GridOverlay path={path} onZoom={(next) => (path = next)} onTap={() => {}} />)
    expect(document.querySelector('[data-slot="grid-overlay-back"]')).toBeNull()
    expect(focused()).toBe(document.querySelector<HTMLElement>('[data-cell="4"]'))
  })
})

describe("VoiceControl push to talk", () => {
  test("holding a key talks, a screen reader click toggles", async () => {
    const onStart = mock()
    const onEnd = mock()
    const view = await render(
      <VoiceControl mode="pushToTalk" state="idle" onStart={onStart} onEnd={onEnd} onStop={() => {}} />,
    )
    const talk = document.querySelector<HTMLElement>('[data-slot="voice-control-talk"]')
    if (!talk) throw new Error("no talk button")
    talk.focus()
    await act(talk, "keydown", " ")
    expect(onStart).toHaveBeenCalledTimes(1)
    await act(talk, "keyup", " ")
    expect(onEnd).toHaveBeenCalledTimes(1)
    await new Promise((resolve) => setTimeout(resolve, 5))
    talk.click()
    expect(onStart).toHaveBeenCalledTimes(2)
    await view.rerender(
      <VoiceControl mode="pushToTalk" state="listening" onStart={onStart} onEnd={onEnd} onStop={() => {}} />,
    )
    talk.click()
    expect(onEnd).toHaveBeenCalledTimes(2)
  })
})

async function act(element: HTMLElement, type: "keydown" | "keyup", key: string) {
  element.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }))
  await settle()
}
