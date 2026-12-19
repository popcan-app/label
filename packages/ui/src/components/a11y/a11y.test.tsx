import { sampleChatScreen, sampleScreenSize, sampleSettingsScreen, sampleTapTargets } from "@popcan/storybook-kit"
import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as barrel from "./index"
import {
  A11yModeBadge,
  CaptionsPanel,
  cursorStops,
  DeviceA11yMirror,
  foldedText,
  gridArea,
  gridCenter,
  gridEntry,
  GridOverlay,
  mirrorDomId,
  moveCursor,
  NumberOverlay,
  numberTargets,
  projectInto,
  sameNode,
  VoiceControl,
  type MirrorNode,
  type MirrorWindow,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

describe("accessibility labels", () => {
  test("every labels const holds strings and functions", () => {
    const consts = labelConsts(barrel)
    expect(Object.keys(consts).toSorted()).toEqual([
      "a11yModeBadgeLabels",
      "captionsPanelLabels",
      "deviceA11yMirrorLabels",
      "gridOverlayLabels",
      "numberOverlayLabels",
      "voiceControlLabels",
    ])
    expectLabelConsts(consts)
  })
})

describe("mirror model", () => {
  test("DOM ids are injective in the node id", () => {
    const ids = ["a.b", "a_b", "a-b", "a b", "a_2e_b", "a😀b", "a\u00e9b", "ab", "a.b.", "_"]
    const dom = ids.map((id) => mirrorDomId("m", id, "pane"))
    expect(new Set(dom).size).toBe(ids.length)
    for (const value of dom) expect(value).toMatch(/^m-[A-Za-z0-9_-]+-pane$/)
    expect(mirrorDomId("m", "a.b", "pane")).not.toBe(mirrorDomId("m", "a_b", "pane"))
    expect(mirrorDomId("m", "x", "pane")).not.toBe(mirrorDomId("m", "x", "window"))
  })

  test("panes with ids that differ only in punctuation get their own headings", () => {
    const windows: MirrorWindow[] = [
      {
        id: "w",
        kind: "app",
        nodes: [
          { id: "a.b", role: "pane", name: "First", children: [{ id: "x", role: "button", name: "X" }] },
          { id: "a_b", role: "pane", name: "Second", children: [{ id: "y", role: "button", name: "Y" }] },
        ],
      },
    ]
    const markup = html(<DeviceA11yMirror windows={windows} onAct={noop} layout="text" />)
    const ids = [...markup.matchAll(/ id="([^"]+)"/g)].map((match) => match[1])
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBeGreaterThanOrEqual(3)
  })
  test("the cursor walks leaves in traversal order and skips unnamed text", () => {
    const windows: MirrorWindow[] = [
      {
        id: "w",
        kind: "app",
        nodes: [
          { id: "a", role: "button", name: "A" },
          { id: "blank", role: "text", name: " " },
          { id: "decor", role: "image" },
          { id: "g", role: "group", children: [{ id: "b", role: "text", name: "B" }] },
        ],
      },
    ]
    expect(cursorStops(windows).map((stop) => stop.id)).toEqual(["a", "b"])
  })

  test("leaving a scrollable list asks for more instead of moving on", () => {
    const stops = cursorStops(sampleChatScreen)
    const last = stops.findIndex((stop) => stop.id === "msg-45-text")
    expect(moveCursor(stops, last, "next")).toEqual({ kind: "more", direction: "forward", scroller: "messages" })
    const first = stops.findIndex((stop) => stop.id === "msg-41-text")
    expect(moveCursor(stops, first, "previous")).toEqual({
      kind: "more",
      direction: "backward",
      scroller: "messages",
    })
    expect(moveCursor(stops, first, "next")).toEqual({ kind: "move", index: first + 1 })
  })

  test("a list that cannot scroll lets the cursor leave", () => {
    const windows: MirrorWindow[] = [
      {
        id: "w",
        kind: "app",
        nodes: [
          { id: "l", role: "list", actions: ["scrollBackward"], children: [{ id: "x", role: "text", name: "X" }] },
          { id: "y", role: "button", name: "Y" },
        ],
      },
    ]
    const stops = cursorStops(windows)
    expect(moveCursor(stops, 0, "next")).toEqual({ kind: "move", index: 1 })
    expect(moveCursor(stops, 0, "previous")).toEqual({ kind: "more", direction: "backward", scroller: "l" })
    expect(moveCursor(stops, 1, "next")).toBeNull()
    expect(moveCursor(stops, 1, "first")).toEqual({ kind: "move", index: 0 })
    expect(moveCursor([], 0, "last")).toBeNull()
  })

  test("unnamed parents take their children's text", () => {
    const node: MirrorNode = {
      id: "row",
      role: "button",
      children: [
        { id: "t1", role: "text", name: "Mia" },
        { id: "t2", role: "text", name: "See you" },
      ],
    }
    expect(foldedText(node)).toBe("Mia See you")
    expect(foldedText({ ...node, name: "Open chat" })).toBe("Open chat")
  })

  test("equal nodes compare equal even when rebuilt", () => {
    const a = sampleSettingsScreen[0]?.nodes[1] as MirrorNode
    const b = JSON.parse(JSON.stringify(a)) as MirrorNode
    expect(sameNode(a, b)).toBe(true)
    expect(sameNode(a, { ...b, name: "Other" })).toBe(false)
    expect(sameNode(a, { ...b, children: b.children?.slice(1) })).toBe(false)
  })

  test("projection maps device pixels onto the screen in percent", () => {
    const project = projectInto(sampleScreenSize)
    expect(project([540, 1200, 1080, 2400])).toEqual({ left: "50%", top: "50%", width: "50%", height: "50%" })
    expect(projectInto({ width: 0, height: 0 })([1, 1, 2, 2]).left).toBe("0%")
  })
})

describe("DeviceA11yMirror markup", () => {
  test("text view is a document with roles and states", () => {
    const markup = html(<DeviceA11yMirror windows={sampleSettingsScreen} onAct={noop} />)
    expect(markup).toContain('data-layout="text"')
    expect(markup).toMatch(/<h1[^>]*>Settings · Notifications<\/h1>/)
    expect(markup).toMatch(/<h2[^>]*>Sound<\/h2>/)
    expect(markup).toContain('role="switch" aria-checked="true"')
    expect(markup).toContain('role="checkbox" aria-checked="mixed"')
    expect(markup).toContain('role="tab" aria-selected="true"')
    expect(markup).toContain('role="slider"')
    expect(markup).toContain('aria-valuenow="9"')
    expect(markup).toContain('aria-valuetext="60%"')
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).toContain('aria-required="true"')
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toMatch(/aria-errormessage="([^"]+)"[\s\S]*id="\1"/)
    expect(markup).toContain('aria-description="Found in the screen image"')
    expect(markup).toContain('aria-disabled="true"')
    expect(markup).toContain(">No label<")
    expect(markup).toContain('role="progressbar"')
  })

  test("lists carry size and position", () => {
    const markup = html(<DeviceA11yMirror windows={sampleChatScreen} onAct={noop} />)
    expect(markup).toContain('<ul role="list" aria-label="Messages"')
    expect(markup).toContain('aria-setsize="48" aria-posinset="41"')
    expect(markup).toContain('aria-description="Guessed label"')
    expect(markup).toContain('data-origin="guessed"')
  })

  test("dialog windows are dialogs", () => {
    const windows: MirrorWindow[] = [
      { id: "d", kind: "dialog", title: "Delete?", nodes: [{ id: "x", role: "button", name: "Delete" }] },
    ]
    expect(html(<DeviceA11yMirror windows={windows} onAct={noop} />)).toMatch(/role="dialog" aria-labelledby="[^"]+"/)
  })

  test("overlay places transparent elements on their bounds", () => {
    const markup = html(
      <DeviceA11yMirror
        windows={sampleChatScreen}
        layout="overlay"
        project={projectInto(sampleScreenSize)}
        onAct={noop}
      />,
    )
    expect(markup).toContain('data-layout="overlay"')
    expect(markup).toContain("forced-color-adjust-none")
    expect(markup).toMatch(/aria-label="Send"[^>]*style="left:83\.33[0-9]*%;top:86\.66[0-9]*%/)
    expect(markup).toContain("text-transparent")
  })

  test("a paused app says so instead of showing the tree", () => {
    const markup = html(<DeviceA11yMirror windows={sampleChatScreen} paused pausedApp="Northbank" onAct={noop} />)
    expect(markup).toContain("The screen reader view is off while Northbank is open")
    expect(markup).not.toContain("data-node-id")
  })

  test("passwords are never echoed", () => {
    const windows: MirrorWindow[] = [
      {
        id: "w",
        kind: "app",
        nodes: [{ id: "p", role: "textbox", name: "Password", password: true, value: "••••" }],
      },
    ]
    const markup = html(<DeviceA11yMirror windows={windows} onAct={noop} />)
    expect(markup).toContain('type="password"')
    expect(markup).not.toContain("••••")
  })
})

describe("number and grid overlays", () => {
  test("typed numbers wait only while a longer number could follow", () => {
    expect(gridEntry("3", 9)).toBe("pick")
    expect(gridEntry("1", 16)).toBe("wait")
    expect(gridEntry("2", 16)).toBe("pick")
    expect(gridEntry("16", 16)).toBe("pick")
    expect(gridEntry("17", 16)).toBe("drop")
    expect(gridEntry("0", 16)).toBe("drop")
    expect(gridEntry("1", 100)).toBe("wait")
    expect(gridEntry("10", 100)).toBe("wait")
  })

  test("numbers follow reading order, row by row", () => {
    const numbered = numberTargets([
      { id: "c", bounds: [600, 105, 700, 200] },
      { id: "a", bounds: [0, 100, 100, 200] },
      { id: "d", bounds: [0, 400, 100, 500] },
      { id: "b", bounds: [300, 90, 400, 190] },
    ])
    expect(numbered.map((target) => `${target.number}${target.id}`)).toEqual(["1a", "2b", "3c", "4d"])
    expect(numberTargets([{ id: "x", bounds: [0, 0, 1, 1] }], 7)[0]?.number).toBe(7)
  })

  test("number badges name their target", () => {
    const markup = html(
      <NumberOverlay targets={sampleTapTargets} project={projectInto(sampleScreenSize)} onPick={noop} />,
    )
    expect(markup).toContain('aria-label="1, Back"')
    expect(markup).toContain('role="group" aria-label="Numbers"')
  })

  test("the grid narrows by cell and centres taps", () => {
    expect(gridArea([])).toEqual({ x: 0, y: 0, width: 1, height: 1 })
    const five = gridArea([5])
    expect(five.x).toBeCloseTo(1 / 3)
    expect(five.y).toBeCloseTo(1 / 3)
    expect(gridCenter([5]).x).toBeCloseTo(0.5)
    expect(gridCenter([9, 1]).x).toBeCloseTo(2 / 3 + 1 / 18)
    expect(gridArea([99]).x).toBeCloseTo(2 / 3)
    expect(gridArea([2], 2, 2)).toEqual({ x: 0.5, y: 0, width: 0.5, height: 0.5 })
  })

  test("grid cells are buttons with a hint", () => {
    const markup = html(<GridOverlay onZoom={noop} onTap={noop} />)
    expect(markup.match(/data-slot="grid-overlay-cell"/g)).toHaveLength(9)
    expect(markup).toContain('aria-label="Square 5"')
    expect(markup).toContain("Enter shows smaller squares")
    expect(html(<GridOverlay path={[1, 2]} onZoom={noop} onTap={noop} />)).toContain(
      'aria-description="Enter taps. Backspace shows larger squares"',
    )
  })
})

describe("captions, voice and the mode badge", () => {
  test("captions are a log with the interim text outside it", () => {
    const markup = html(
      <CaptionsPanel lines={[{ id: "1", text: "Hello", source: "Phone", time: "18:02" }]} partial="And th" />,
    )
    expect(markup).toMatch(/role="log"[^>]*aria-live="polite"/)
    expect(markup.match(/aria-label="Caption history"/g)).toHaveLength(1)
    expect(markup).not.toContain('role="group"')
    expect(markup).toContain("18:02 · Phone")
    expect(markup).toMatch(/<\/div><p data-slot="captions-panel-partial" aria-hidden="true"/)
    expect(html(<CaptionsPanel lines={[]} />)).toContain("Captions appear here")
  })

  test("the voice bar shows state and only offers Stop while busy", () => {
    const idle = html(<VoiceControl mode="pushToTalk" state="idle" onStart={noop} onStop={noop} />)
    expect(idle).toContain('aria-pressed="false"')
    expect(idle).toContain("Not listening")
    expect(idle).not.toContain('data-slot="voice-control-stop"')
    const listening = html(
      <VoiceControl mode="pushToTalk" state="listening" transcript="tap send" onStart={noop} onStop={noop} />,
    )
    expect(listening).toContain('aria-pressed="true"')
    expect(listening).toContain('role="status"')
    expect(listening).toContain('data-slot="voice-control-stop"')
    expect(listening).toContain("tap send")
    expect(
      html(<VoiceControl mode="conversation" state="error" error="No server" onStart={noop} onStop={noop} />),
    ).toContain("No server")
  })

  test("the badge says the mode is on and where the bridge is off", () => {
    expect(html(<A11yModeBadge />)).toContain("Accessibility mode on")
    expect(html(<A11yModeBadge paused app="Northbank" />)).toContain("off in Northbank")
  })
})
