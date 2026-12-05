import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import * as brand from "./index"

const consts = Object.fromEntries(Object.entries(brand).filter(([name]) => /^[a-z][A-Za-z]*Labels$/.test(name)))

describe("brand label consts", () => {
  test("every one is exported and holds non-empty strings", () => {
    expect(Object.keys(consts).toSorted()).toEqual(["popcanLogoLabels", "popcanMarkLabels", "popcanWordmarkLabels"])
    for (const value of Object.values(consts)) {
      expect(Object.getPrototypeOf(value)).toBe(Object.prototype)
      for (const item of Object.values(value as object)) {
        expect(typeof item === "function" || (typeof item === "string" && item.trim() !== "")).toBe(true)
      }
    }
  })

  test.each([
    ["PopcanLogo", <brand.PopcanLogo key="l" />, brand.popcanLogoLabels.label],
    ["PopcanMark", <brand.PopcanMark key="m" />, brand.popcanMarkLabels.label],
    ["PopcanWordmark", <brand.PopcanWordmark key="w" />, brand.popcanWordmarkLabels.label],
  ] as const)("%s is named by its const", (_, element, label) => {
    expect(renderToStaticMarkup(element)).toContain(`aria-label="${label}"`)
  })
})
