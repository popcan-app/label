import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Field } from "./field"
import { ScrollArea } from "./scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select"
import { Separator } from "./separator"
import { normalizeSliderValue, Slider, sliderBounds } from "./slider"

const html = (node: ReactNode) => renderToStaticMarkup(node)

function tags(markup: string, slot: string): string[] {
  return markup.match(new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`, "g")) ?? []
}

function tag(markup: string, slot: string): string {
  const [found] = tags(markup, slot)
  if (!found) throw new Error(`no element with data-slot ${slot}`)
  return found
}

function attr(element: string, name: string): string | undefined {
  return element.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
}

const hostile = "<img src=x onerror=alert(1)><script>alert(1)</script>‮evil\u0007"

const regions = (
  <SelectContent>
    <SelectItem value="eu">Europe</SelectItem>
  </SelectContent>
)

describe("sliderBounds", () => {
  test.each([
    [0, 100, 1, { min: 0, max: 100, step: 1 }],
    [10, 5, 1, { min: 10, max: 10, step: 1 }],
    [Number.NaN, 50, 0, { min: 0, max: 50, step: 1 }],
    [0, Number.POSITIVE_INFINITY, -2, { min: 0, max: 0, step: 1 }],
    [-5, 5, 0.5, { min: -5, max: 5, step: 0.5 }],
  ])("min %p max %p step %p", (min, max, step, expected) => {
    expect(sliderBounds(min, max, step)).toEqual(expected)
  })
})

describe("normalizeSliderValue", () => {
  const percent = sliderBounds(0, 100, 1)
  test.each<[string, number[], ReturnType<typeof sliderBounds>, number[]]>([
    ["keeps a valid value", [40], percent, [40]],
    ["clamps below and above", [-10, 300], percent, [0, 100]],
    ["sorts a reversed range", [70, 20], percent, [20, 70]],
    ["replaces NaN and infinity with min", [Number.NaN, Number.POSITIVE_INFINITY], percent, [0, 0]],
    ["snaps to the step", [33], sliderBounds(0, 100, 10), [30]],
    ["avoids float drift", [0.30000000000000004, 0.7], sliderBounds(0, 1, 0.1), [0.3, 0.7]],
    ["snaps from an offset min", [1.6], sliderBounds(0.05, 3, 1), [2.05]],
    ["caps the number of thumbs", [1, 2, 3, 4], percent, [1, 2]],
    ["returns nothing for nothing", [], percent, []],
    ["handles huge values", [1e308], sliderBounds(0, 1, 0.1), [1]],
  ])("%s", (_name, values, bounds, expected) => {
    expect(normalizeSliderValue(values, bounds)).toEqual(expected)
  })
})

describe("Select", () => {
  test("the trigger is wired to the field and shows the placeholder", () => {
    const markup = html(
      <Field label="Region" description="Where traffic exits." error="Pick one.">
        <Select>
          <SelectTrigger placeholder="Choose a region" />
          {regions}
        </Select>
      </Field>,
    )
    const trigger = tag(markup, "select-trigger")
    expect(attr(trigger, "role")).toBe("combobox")
    expect(attr(trigger, "id")).toBe(attr(tag(markup, "field-label"), "for"))
    expect(attr(trigger, "aria-invalid")).toBe("true")
    expect(attr(trigger, "aria-describedby")).toBe(
      `${attr(tag(markup, "field-description"), "id")} ${attr(tag(markup, "field-error"), "id")}`,
    )
    expect(attr(trigger, "data-placeholder")).toBe("")
    expect(markup).toContain("Choose a region")
  })

  test("a required field marks the trigger required and className merges", () => {
    const markup = html(
      <Field label="Region" required>
        <Select>
          <SelectTrigger className="w-48" placeholder="Choose" />
          {regions}
        </Select>
      </Field>,
    )
    const trigger = tag(markup, "select-trigger")
    expect(attr(trigger, "aria-required")).toBe("true")
    expect(attr(trigger, "class")).toContain("w-48")
    expect(attr(trigger, "class")).toContain("min-w-0")
  })

  test("the value slot carries the truncation classes Radix strips from Value", () => {
    const markup = html(
      <Select defaultValue="eu">
        <SelectTrigger aria-label="Region" placeholder={hostile} />
        {regions}
      </Select>,
    )
    expect(attr(tag(markup, "select-trigger"), "data-placeholder")).toBeUndefined()
    const value = attr(tag(markup, "select-value"), "class") ?? ""
    expect(value).toContain("min-w-0")
    expect(value).toContain("*:truncate")
    expect(markup).toMatch(/data-slot="select-value"[^>]*><span dir="auto"/)
  })

  test("a disabled field disables the trigger", () => {
    const markup = html(
      <Field label="Region" disabled>
        <Select>
          <SelectTrigger placeholder="Choose" />
          {regions}
        </Select>
      </Field>,
    )
    expect(tag(markup, "select-trigger")).toContain(" disabled=")
  })

  test("a closed select renders no options and escapes a hostile placeholder", () => {
    const markup = html(
      <Select>
        <SelectTrigger aria-label="Region" placeholder={hostile} />
        {regions}
      </Select>,
    )
    expect(markup).not.toContain('role="option"')
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(attr(tag(markup, "select-trigger"), "aria-invalid")).toBeUndefined()
  })
})

describe("Slider", () => {
  test("a single slider names its thumb and shows a tabular value", () => {
    const markup = html(<Slider label="Volume" defaultValue={[40]} valueLabel={(value) => `${value[0]}%`} />)
    const thumbs = tags(markup, "slider-thumb")
    expect(thumbs).toHaveLength(1)
    expect(attr(tag(markup, "slider-value"), "class")).toContain("tabular-nums")
    expect(markup).toContain("40%")
    expect(tag(markup, "slider")).not.toContain("data-disabled")
  })

  test("inside a field thumbs are labelled by the field label and their own names", () => {
    const markup = html(
      <Field label="Upload size" error="Too big.">
        <Slider defaultValue={[10, 20]} thumbLabels={["Minimum", "Maximum"]} />
      </Field>,
    )
    const labelId = attr(tag(markup, "field-label"), "id")
    const errorId = attr(tag(markup, "field-error"), "id")
    const thumbs = tags(markup, "slider-thumb")
    expect(thumbs).toHaveLength(2)
    for (const thumb of thumbs) {
      const labelledBy = attr(thumb, "aria-labelledby")?.split(" ") ?? []
      expect(labelledBy[0]).toBe(labelId)
      expect(labelledBy).toHaveLength(2)
      expect(attr(thumb, "aria-describedby")).toBe(errorId)
      expect(attr(thumb, "aria-invalid")).toBe("true")
    }
    expect(markup).toContain(">Minimum<")
    expect(markup).toContain(">Maximum<")
  })

  test("a disabled field disables the slider and an empty value still renders one thumb", () => {
    const markup = html(
      <Field label="Volume" disabled>
        <Slider defaultValue={[]} />
      </Field>,
    )
    expect(tag(markup, "slider")).toContain("data-disabled")
    expect(tag(markup, "slider-root")).toContain("data-disabled")
    expect(tags(markup, "slider-thumb")).toHaveLength(1)
  })

  test("outside a field a range names each thumb by the label and its own name, with value text", () => {
    const markup = html(
      <Slider
        id="upload"
        label="Upload size"
        defaultValue={[70, 20]}
        thumbLabels={["Minimum", "Maximum"]}
        valueText={(value, index) => `${index}:${value} MB`}
      />,
    )
    const [low, high] = tags(markup, "slider-thumb")
    expect(attr(low ?? "", "aria-label")).toBe("Upload size Minimum")
    expect(attr(high ?? "", "aria-label")).toBe("Upload size Maximum")
    expect(attr(low ?? "", "aria-valuetext")).toBe("0:20 MB")
    expect(attr(high ?? "", "aria-valuetext")).toBe("1:70 MB")
    expect(attr(low ?? "", "id")).toBe("upload")
    expect(attr(high ?? "", "id")).toBeUndefined()
    expect(attr(low ?? "", "aria-labelledby")).toBeUndefined()
  })

  test("the first thumb takes the field control id and a controlled value is clamped", () => {
    const markup = html(
      <Field label="Volume">
        <Slider value={[250]} max={100} valueText={String} />
      </Field>,
    )
    const thumb = tag(markup, "slider-thumb")
    expect(attr(thumb, "id")).toBe(attr(tag(markup, "field-label"), "for"))
    expect(attr(thumb, "aria-valuetext")).toBe("100")
    expect(attr(thumb, "aria-labelledby")).toBe(attr(tag(markup, "field-label"), "id"))
  })

  test("hostile labels are escaped", () => {
    const markup = html(<Slider label={hostile} thumbLabels={[hostile]} valueLabel={() => hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("Separator", () => {
  test("decorative by default", () => {
    const sep = tag(html(<Separator />), "separator")
    expect(attr(sep, "role")).toBe("none")
    expect(attr(sep, "data-orientation")).toBe("horizontal")
  })

  test("semantic and vertical when asked", () => {
    const sep = tag(html(<Separator decorative={false} orientation="vertical" />), "separator")
    expect(attr(sep, "role")).toBe("separator")
    expect(attr(sep, "aria-orientation")).toBe("vertical")
  })
})

describe("ScrollArea", () => {
  test("a labelled viewport is a focusable region", () => {
    const markup = html(
      <ScrollArea label="Screenshots" className="h-48">
        <p>{hostile}</p>
      </ScrollArea>,
    )
    expect(attr(tag(markup, "scroll-area"), "class")).toContain("h-48")
    const viewport = tag(markup, "scroll-area-viewport")
    expect(attr(viewport, "role")).toBe("region")
    expect(attr(viewport, "aria-label")).toBe("Screenshots")
    expect(attr(viewport, "tabindex")).toBe("0")
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  test("an unlabelled viewport is not a tab stop", () => {
    const viewport = tag(html(<ScrollArea orientation="both">content</ScrollArea>), "scroll-area-viewport")
    expect(attr(viewport, "role")).toBeUndefined()
    expect(attr(viewport, "tabindex")).toBeUndefined()
  })
})
