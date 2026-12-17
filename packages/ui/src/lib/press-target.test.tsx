import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { pressTarget } from "./press-target"

test("a link when there is an address, a plain button when there is none", () => {
  const own = { children: "Open", className: "x", "data-slot": "row" }
  expect(renderToStaticMarkup(pressTarget({ ...own, href: "#a" }))).toMatch(/^<a [^>]*href="#a"/)
  expect(renderToStaticMarkup(pressTarget(own))).toMatch(/^<button type="button"/)
  expect(renderToStaticMarkup(pressTarget({ ...own, disabled: true }))).toContain("disabled")
})
