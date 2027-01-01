import { click, focused, mount, settle, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, expect, test } from "bun:test"
import { useState } from "react"
import { OfferDialog } from "./offer-dialog"
import { OfferSheet } from "./offer-sheet"

let mounted: Mounted | undefined
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

const sorts = [
  { id: "you", label: "Best for you" },
  { id: "ends", label: "Ends soon" },
]
const categories = [
  { id: "", name: "All products", count: 20 },
  { id: "dairy", name: "Dairy", count: 5 },
]
const button = (text: string) =>
  [...document.querySelectorAll<HTMLElement>("button")].find((b) => b.textContent?.startsWith(text))

function Filters() {
  const [open, setOpen] = useState(false)
  const [sort, setSort] = useState("you")
  const [category, setCategory] = useState("")
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Filter
      </button>
      <OfferSheet
        open={open}
        onOpenChange={setOpen}
        sorts={sorts}
        sort={sort}
        onSort={setSort}
        categories={categories}
        category={category}
        onCategory={setCategory}
      />
      <output>{`${sort} ${category}`}</output>
    </>
  )
}

test("one tap chooses, closes and gives the focus back", async () => {
  mounted = await mount(<Filters />)
  await click(button("Filter")!)
  await settle()
  expect(button("Best for you")?.getAttribute("aria-pressed")).toBe("true")
  expect(button("All products")?.getAttribute("aria-pressed")).toBe("true")
  await click(button("Dairy")!)
  await settle()
  expect(document.querySelector("output")?.textContent).toBe("you dairy")
  expect(document.querySelector('[role="dialog"][data-state="open"]')).toBeNull()
  expect(focused()).toBe(button("Filter")!)
})

test("an opened offer has its whole name as the title and turns on from there", async () => {
  const sent: string[] = []
  const name = "Organic wholegrain strawberry-and-blackcurrant yoghurt without added sugar"
  mounted = await mount(
    <OfferDialog
      offer={{ id: "o1", title: name, state: "off", price: "€1.49" }}
      onClose={() => {}}
      onTurnOn={(id) => sent.push(id)}
    />,
  )
  await settle()
  const dialog = document.querySelector('[role="dialog"]')
  const title = document.getElementById(dialog?.getAttribute("aria-labelledby") ?? "")
  expect(title?.textContent).toBe(name)
  await click(button("Turn on")!)
  expect(sent).toEqual(["o1"])
})
