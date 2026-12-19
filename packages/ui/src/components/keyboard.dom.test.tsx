import { click, focused, mount, press, settle, typeInto, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, test } from "bun:test"
import { useState } from "react"
import { Button } from "./button"
import { CommandPalette } from "./command-palette"
import { Dialog, DialogContent, DialogTrigger } from "./dialog"
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select"
import { SourceList, SourceListGroup, SourceListItem } from "./source-list"
import { Splitter } from "./splitter"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"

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

function byRole(role: string, name?: string): HTMLElement {
  const found = [...document.querySelectorAll<HTMLElement>(`[role="${role}"]:not([hidden])`)].find(
    (element) => name === undefined || element.getAttribute("aria-label") === name || element.textContent === name,
  )
  if (!found) throw new Error(`no ${role} ${name ?? ""}`)
  return found
}

function button(name: string): HTMLButtonElement {
  const found = [...document.querySelectorAll("button")].find(
    (element) => element.getAttribute("aria-label") === name || element.textContent === name,
  )
  if (!found) throw new Error(`no button ${name}`)
  return found
}

const saveButton = <Button>Save</Button>

function Controlled() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open settings</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Settings" showClose />
      </Dialog>
    </>
  )
}

function Picker() {
  const [value, setValue] = useState("phone")
  return (
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger aria-label="Device" />
      <SelectContent>
        <SelectItem value="phone">Phone</SelectItem>
        <SelectItem value="tablet">Tablet</SelectItem>
        <SelectItem value="watch" disabled>
          Watch
        </SelectItem>
        <SelectItem value="tv">TV</SelectItem>
      </SelectContent>
    </Select>
  )
}

function Resizable() {
  const [width, setWidth] = useState(240)
  return (
    <Splitter
      edge="start"
      value={width}
      onValueChange={setWidth}
      min={180}
      max={480}
      resetValue={276}
      label="Resize sidebar"
    />
  )
}

function Palette({ onSelect }: { onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Commands</Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        onSelect={onSelect}
        groups={[
          {
            id: "go",
            label: "Go to",
            items: [
              { id: "home", label: "Home" },
              { id: "apps", label: "Apps" },
              { id: "off", label: "Offline", disabled: true },
              { id: "files", label: "Files" },
            ],
          },
        ]}
      />
    </>
  )
}

describe("Dialog", () => {
  test("opens as a labelled modal, closes on Escape and returns focus to its trigger", async () => {
    await render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Rename</Button>
        </DialogTrigger>
        <DialogContent title="Rename phone" footer={saveButton} showClose>
          <input aria-label="Name" />
        </DialogContent>
      </Dialog>,
    )
    const trigger = button("Rename")
    await click(trigger)
    await settle()
    const dialog = byRole("dialog")
    const title = document.getElementById(dialog.getAttribute("aria-labelledby") ?? "")
    expect(title?.textContent).toBe("Rename phone")
    expect(dialog.contains(focused())).toBe(true)
    await press("Escape")
    await settle()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(focused()).toBe(trigger)
  })
})

describe("Dialog without a trigger", () => {
  test("returns focus to whatever opened it", async () => {
    await render(<Controlled />)
    const opener = button("Open settings")
    await click(opener)
    await settle()
    expect(byRole("dialog").contains(focused())).toBe(true)
    await press("Escape")
    await settle()
    expect(focused()).toBe(opener)
  })
})

describe("Select", () => {
  test("is a combobox that opens with the keyboard, skips disabled options and returns focus", async () => {
    await render(<Picker />)
    const trigger = byRole("combobox", "Device")
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    trigger.focus()
    await press("ArrowDown")
    await settle()
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(byRole("listbox")).toBeTruthy()
    expect(focused()?.getAttribute("role")).toBe("option")
    expect(focused()?.textContent).toBe("Phone")
    await press("ArrowDown")
    expect(focused()?.textContent).toBe("Tablet")
    await press("ArrowDown")
    expect(focused()?.textContent).toBe("TV")
    await press("Enter")
    await settle()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(trigger.textContent).toContain("TV")
    expect(focused()).toBe(trigger)
  })

  test("Escape closes without changing the value", async () => {
    await render(<Picker />)
    const trigger = byRole("combobox", "Device")
    trigger.focus()
    await press("Enter")
    await settle()
    await press("ArrowDown")
    await press("Escape")
    await settle()
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(trigger.textContent).toContain("Phone")
    expect(focused()).toBe(trigger)
  })
})

describe("Tabs", () => {
  test("arrows move between tabs, skip disabled ones and wrap; Home and End jump", async () => {
    await render(
      <Tabs defaultValue="screen">
        <TabsList aria-label="Views">
          <TabsTrigger value="screen">Screen</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="dom" disabled>
            DOM
          </TabsTrigger>
          <TabsTrigger value="traffic">Traffic</TabsTrigger>
        </TabsList>
        <TabsContent value="screen">Screen panel</TabsContent>
        <TabsContent value="logs">Logs panel</TabsContent>
        <TabsContent value="traffic">Traffic panel</TabsContent>
      </Tabs>,
    )
    expect(byRole("tablist", "Views")).toBeTruthy()
    const screen = byRole("tab", "Screen")
    expect(screen.getAttribute("aria-selected")).toBe("true")
    screen.focus()
    await press("ArrowRight")
    expect(focused()?.textContent).toBe("Logs")
    expect(byRole("tab", "Logs").getAttribute("aria-selected")).toBe("true")
    const panel = byRole("tabpanel")
    expect(panel.textContent).toBe("Logs panel")
    expect(panel.getAttribute("aria-labelledby")).toBe(byRole("tab", "Logs").id)
    await press("ArrowRight")
    expect(focused()?.textContent).toBe("Traffic")
    await press("ArrowRight")
    expect(focused()?.textContent).toBe("Screen")
    await press("End")
    expect(focused()?.textContent).toBe("Traffic")
    await press("Home")
    expect(focused()?.textContent).toBe("Screen")
  })
})

describe("Splitter", () => {
  test("is a focusable vertical separator moved by arrows, Home, End and reset by Enter", async () => {
    await render(<Resizable />)
    const splitter = byRole("separator", "Resize sidebar")
    expect(splitter.tabIndex).toBe(0)
    expect(splitter.getAttribute("aria-orientation")).toBe("vertical")
    expect(splitter.getAttribute("aria-valuemin")).toBe("180")
    expect(splitter.getAttribute("aria-valuemax")).toBe("480")
    splitter.focus()
    await press("ArrowRight")
    expect(splitter.getAttribute("aria-valuenow")).toBe("256")
    await press("ArrowLeft")
    await press("ArrowLeft")
    expect(splitter.getAttribute("aria-valuenow")).toBe("224")
    await press("End")
    expect(splitter.getAttribute("aria-valuenow")).toBe("480")
    await press("Home")
    expect(splitter.getAttribute("aria-valuenow")).toBe("180")
    await press("Enter")
    expect(splitter.getAttribute("aria-valuenow")).toBe("276")
  })
})

describe("SourceList", () => {
  test("is a labelled nav where arrows, Home and End move focus and skip disabled items", async () => {
    await render(
      <SourceList label="Sections">
        <SourceListGroup label="Main">
          <SourceListItem label="Home" selected />
          <SourceListItem label="Apps" />
          <SourceListItem label="Files" disabled />
          <SourceListItem label="Settings" />
        </SourceListGroup>
      </SourceList>,
    )
    const nav = document.querySelector('nav[aria-label="Sections"]')
    expect(nav).not.toBeNull()
    const home = button("Home")
    expect(home.getAttribute("aria-current")).toBe("page")
    home.focus()
    await press("ArrowDown")
    expect(focused()?.textContent).toBe("Apps")
    await press("ArrowDown")
    expect(focused()?.textContent).toBe("Settings")
    await press("ArrowDown")
    expect(focused()?.textContent).toBe("Settings")
    await press("Home")
    expect(focused()?.textContent).toBe("Home")
    await press("End")
    expect(focused()?.textContent).toBe("Settings")
    await press("ArrowUp")
    expect(focused()?.textContent).toBe("Apps")
  })
})

describe("CommandPalette", () => {
  test("a combobox drives the listbox by active descendant; Enter runs, Escape closes and returns focus", async () => {
    const chosen: string[] = []
    await render(<Palette onSelect={(id) => chosen.push(id)} />)
    const trigger = button("Commands")
    await click(trigger)
    await settle()
    const input = byRole("combobox", "Commands")
    expect(focused()).toBe(input)
    expect(input.getAttribute("aria-expanded")).toBe("true")
    const listbox = document.getElementById(input.getAttribute("aria-controls") ?? "")
    expect(listbox?.getAttribute("role")).toBe("listbox")
    const active = () => document.getElementById(input.getAttribute("aria-activedescendant") ?? "")?.textContent
    expect(active()).toBe("Home")
    await press("ArrowDown")
    expect(active()).toBe("Apps")
    await press("ArrowDown")
    expect(active()).toBe("Files")
    await press("ArrowDown")
    expect(active()).toBe("Home")
    await press("ArrowUp")
    expect(active()).toBe("Files")
    await press("Escape")
    await settle()
    expect(document.querySelector('[role="combobox"]')).toBeNull()
    expect(focused()).toBe(trigger)
    expect(chosen).toEqual([])
    await click(trigger)
    await settle()
    await press("ArrowDown")
    await press("Enter")
    await settle()
    expect(chosen).toEqual(["apps"])
    expect(document.querySelector('[role="combobox"]')).toBeNull()
    expect(focused()).toBe(trigger)
  })

  test("an empty search says so in a status and leaves no empty listbox", async () => {
    await render(<Palette onSelect={() => {}} />)
    await click(button("Commands"))
    await settle()
    const input = byRole("combobox", "Commands") as HTMLInputElement
    await typeInto(input, "zzzz")
    expect(input.getAttribute("aria-expanded")).toBe("false")
    expect(input.hasAttribute("aria-controls")).toBe(false)
    expect(byRole("status").textContent).toBe("Nothing found")
  })
})
