import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { IconButton } from "./button"
import { Checkbox } from "./checkbox"
import { Field } from "./field"
import { Input } from "./input"
import { RadioGroup, RadioGroupItem } from "./radio-group"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import { Switch } from "./switch"
import { Tabs, TabsList, TabsTrigger } from "./tabs"
import { Textarea } from "./textarea"

const html = (node: ReactNode) => renderToStaticMarkup(node)

function tag(markup: string, slot: string): string {
  const found = markup.match(new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`))
  if (!found) throw new Error(`no element with data-slot ${slot}`)
  return found[0]
}

function attr(element: string, name: string): string | undefined {
  return element.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
}

describe("Field wiring", () => {
  test("the label names the control and the description and error describe it", () => {
    const markup = html(
      <Field label="Device name" description="Shown in the sidebar." error="Already taken.">
        <Input />
      </Field>,
    )
    const control = tag(markup, "input-control")
    const id = attr(control, "id")
    expect(id).toBeTruthy()
    expect(attr(tag(markup, "field-label"), "for")).toBe(id)
    expect(attr(control, "aria-describedby")).toBe(
      `${attr(tag(markup, "field-description"), "id")} ${attr(tag(markup, "field-error"), "id")}`,
    )
    expect(attr(control, "aria-invalid")).toBe("true")
  })

  test("without an error the control is valid and points only at the description", () => {
    const markup = html(
      <Field label="Notes" description="Optional.">
        <Textarea />
      </Field>,
    )
    const control = tag(markup, "textarea")
    expect(attr(control, "aria-invalid")).toBeUndefined()
    expect(attr(control, "aria-describedby")).toBe(attr(tag(markup, "field-description"), "id"))
    expect(markup).not.toContain('data-slot="field-error"')
  })

  test("disabled and required reach the control, own props win", () => {
    const markup = html(
      <Field label="Name" disabled required>
        <Input id="own" aria-describedby="hint" />
      </Field>,
    )
    const control = tag(markup, "input-control")
    expect(attr(control, "id")).toBe("own")
    expect(attr(control, "aria-describedby")).toBe("hint")
    expect(control).toContain(" disabled=")
    expect(control).toContain(" required=")
  })

  test("groups are labelled by the field label", () => {
    const radio = html(
      <Field label="Agent access">
        <RadioGroup>
          <RadioGroupItem value="a" label="Ask me first" />
        </RadioGroup>
      </Field>,
    )
    expect(attr(tag(radio, "radio-group"), "aria-labelledby")).toBe(attr(tag(radio, "field-label"), "id"))
    const segmented = html(
      <SegmentedControl aria-label="View">
        <SegmentedControlItem value="list">List</SegmentedControlItem>
      </SegmentedControl>,
    )
    expect(attr(tag(segmented, "segmented-control"), "aria-labelledby")).toBeUndefined()
  })

  test("switch and checkbox take the field id so the label clicks them", () => {
    for (const control of [<Switch key="s" />, <Checkbox key="c" />]) {
      const markup = html(
        <Field label="Keep awake" layout="row">
          {control}
        </Field>,
      )
      const id = attr(tag(markup, "field-label"), "for")
      expect(markup).toContain(`id="${id}"`)
      expect(markup).toContain('role="')
    }
  })
})

describe("Hostile text", () => {
  const hostile = '<img src=x onerror="alert(1)">‮gnp.exe\u0007'

  test("is escaped, never injected", () => {
    const markup = html(
      <Field label={hostile} description={hostile} error={hostile}>
        <Input defaultValue={hostile} placeholder={hostile} />
      </Field>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).toContain("&lt;img")
  })

  test("user text in inputs follows its own direction", () => {
    expect(attr(tag(html(<Input aria-label="Name" />), "input-control"), "dir")).toBe("auto")
    expect(attr(tag(html(<Textarea aria-label="Notes" />), "textarea"), "dir")).toBe("auto")
  })
})

describe("Selection indicators", () => {
  test("only the selected tab carries the indicator", () => {
    const markup = html(
      <Tabs defaultValue="logs">
        <TabsList aria-label="Views">
          <TabsTrigger value="screen">Screen</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    expect(markup.match(/data-slot="tabs-indicator"/g)?.length).toBe(1)
    expect(markup.indexOf('data-slot="tabs-indicator"')).toBeGreaterThan(markup.indexOf(">Screen<"))
  })

  test("a controlled tab list follows its value", () => {
    const markup = html(
      <Tabs value="screen">
        <TabsList aria-label="Views">
          <TabsTrigger value="screen">Screen</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    expect(markup.indexOf('data-slot="tabs-indicator"')).toBeLessThan(markup.indexOf(">Screen<"))
  })

  test("every part has its slot", () => {
    const markup = html(
      <>
        <Switch aria-label="a" />
        <Checkbox aria-label="b" defaultChecked />
        <RadioGroup aria-label="c" defaultValue="x">
          <RadioGroupItem value="x" label="X" />
        </RadioGroup>
        <SegmentedControl aria-label="d" defaultValue="x">
          <SegmentedControlItem value="x">X</SegmentedControlItem>
        </SegmentedControl>
      </>,
    )
    for (const slot of [
      "switch",
      "switch-thumb",
      "checkbox",
      "checkbox-indicator",
      "radio-group",
      "radio-group-item",
      "segmented-control",
      "segmented-control-item",
    ]) {
      expect(markup).toContain(`data-slot="${slot}"`)
    }
  })
})

describe("Non-text contrast and forced colours", () => {
  test("checkbox, radio, switch and fields draw a real 3:1 border, not only a shadow", () => {
    expect(tag(html(<Checkbox aria-label="c" />), "checkbox")).toContain("border border-control")
    expect(tag(html(<Switch aria-label="s" />), "switch")).toContain("border border-transparent bg-control")
    expect(tag(html(<Input aria-label="i" />), "input")).toContain("border border-control")
    expect(html(<Textarea aria-label="t" />)).toContain("border border-control")
    expect(
      html(
        <RadioGroup aria-label="r">
          <RadioGroupItem value="a" label="A" />
        </RadioGroup>,
      ),
    ).toContain("border border-control")
  })

  test("placeholders use the full muted colour", () => {
    expect(html(<Input aria-label="i" placeholder="p" />)).toContain("placeholder:text-muted-foreground ")
    expect(html(<Input aria-label="i" placeholder="p" />)).not.toContain("placeholder:text-muted-foreground/")
  })

  test("a checked switch keeps its thumb readable on the primary track", () => {
    expect(tag(html(<Switch aria-label="s" defaultChecked />), "switch-thumb")).toContain(
      "in-data-[state=checked]:bg-primary-foreground",
    )
  })

  test("nothing hides its outline outside forced colours only", () => {
    const markup = html(
      <>
        <Input aria-label="i" />
        <Textarea aria-label="t" />
        <Checkbox aria-label="c" />
      </>,
    )
    expect(markup).not.toContain("outline-none")
  })
})

describe("IconButton", () => {
  test("its title is its label and large density shows the label", () => {
    const markup = html(
      <IconButton label="Take snapshot">
        <svg aria-hidden />
      </IconButton>,
    )
    expect(markup).toContain('aria-label="Take snapshot"')
    expect(markup).toContain('title="Take snapshot"')
    expect(markup).toMatch(
      /data-slot="icon-button-label" aria-hidden="true" class="hidden truncate large:inline">Take snapshot</,
    )
    expect(markup).toContain("large:w-auto")
  })
})
