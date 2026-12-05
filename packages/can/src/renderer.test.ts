import { describe, expect, test } from "bun:test"
import { cameraPosition, WebGLUnavailableError } from "./stage"
import {
  CAN_VIEWS,
  createCanRenderer,
  resolveColors,
  textureChange,
  textureUrlAllowed,
  variantOf,
  wrapOffset,
} from "./renderer"

const BASE = "https://cannery.example/editor/"

describe("resolveColors", () => {
  test("a metal tab takes the metal, a coloured tab its colour", () => {
    const metal = resolveColors({ base: "#2F7BE5", tab: "metal" })
    expect(metal.tab).toEqual({ color: metal.metal, metal: true })
    expect(resolveColors({ base: "#2F7BE5", tab: "#E8442E" }).tab).toEqual({ color: "#E8442E", metal: false })
  })

  test("the accent tints the metal parts", () => {
    expect(resolveColors({ base: "#000000" }).metal).toBe("#dfe2e6")
    expect(resolveColors({ base: "#000000", accent: "#e2c27a" }).metal).not.toBe("#dfe2e6")
  })

  test.each([
    ["css injection", "red;background:url(x)"],
    ["named colour", "red"],
    ["function", "rgb(1,2,3)"],
    ["long hex", "#1234567"],
    ["control characters", "#12\u000045"],
    ["bidi", "#‮12345"],
  ])("%s falls back to defaults", (_name, bad) => {
    const c = resolveColors({ base: bad, ink: bad, tab: bad, accent: bad })
    expect(c).toEqual(resolveColors({ base: "#e8442e" }))
  })

  test("missing colours do not throw", () => {
    expect(resolveColors(null).base).toBe("#e8442e")
  })
})

describe("wrapOffset", () => {
  test.each([
    [0, 0],
    [0.25, 0.25],
    [1, 0],
    [1.75, 0.75],
    [-0.25, 0.75],
    [-3.5, 0.5],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
    ["0.5", 0],
  ])("%p wraps to %p", (input, expected) => {
    expect(wrapOffset(input)).toBeCloseTo(expected, 12)
  })
})

describe("textureUrlAllowed", () => {
  test.each([
    ["relative", "textures/a.webp", true],
    ["https", "https://assets.example/0a1b.webp", true],
    ["blob", "blob:https://cannery.example/1234", true],
    ["data image", "data:image/webp;base64,AAAA", true],
    ["javascript", "javascript:alert(1)", false],
    ["data html", "data:text/html,<script>alert(1)</script>", false],
    ["file", "file:///etc/passwd", false],
    ["empty", "", false],
    ["oversized", "https://assets.example/" + "a".repeat(9_000_000), false],
  ])("%s", (_name, url, allowed) => {
    expect(textureUrlAllowed(url, BASE)).toBe(allowed)
  })
})

describe("textureChange", () => {
  const canvas = {} as HTMLCanvasElement
  const other = {} as HTMLCanvasElement
  test.each([
    ["a new source replaces", null, undefined, canvas, undefined, "replace"],
    ["another source replaces", canvas, 1, other, 1, "replace"],
    ["clearing replaces", canvas, 1, null, 1, "replace"],
    ["a new revision of the same canvas refreshes", canvas, 1, canvas, 2, "refresh"],
    ["a first revision refreshes", canvas, undefined, canvas, 0, "refresh"],
    ["the same revision does nothing", canvas, 3, canvas, 3, "none"],
    ["a URL is never refreshed in place", "a.webp", 1, "a.webp", 2, "none"],
    ["nothing to refresh", null, 1, null, 2, "none"],
  ] as const)("%s", (_, source, revision, next, nextRevision, want) => {
    expect(textureChange(source, revision, next, nextRevision)).toBe(want)
  })
})

describe("views", () => {
  test("unknown variants show three quarters", () => {
    expect(variantOf("side")).toBe("side")
    expect(variantOf("lid")).toBe("lid")
    expect(variantOf("under")).toBe("three")
    expect(variantOf(undefined)).toBe("three")
  })

  test("the whole can fits the three-quarter and side views of a square canvas", () => {
    for (const v of [CAN_VIEWS.three, CAN_VIEWS.side]) {
      const [, y] = cameraPosition(v)
      const tilt = Math.asin(Math.min(1, Math.abs(y - v.t[1]) / v.d))
      const visible = 2 * v.d * Math.tan((15 * Math.PI) / 180)
      const projected = 5.08 * Math.cos(tilt) + 2 * Math.sin(tilt)
      expect(projected).toBeLessThan(visible)
    }
  })
})

describe("createCanRenderer", () => {
  test("throws WebGLUnavailableError without WebGL", () => {
    const canvas = {
      width: 300,
      height: 150,
      style: {},
      setAttribute: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      getContext: () => null,
    } as unknown as HTMLCanvasElement
    const quiet = console.error
    console.error = () => {}
    try {
      expect(() => createCanRenderer(canvas, { colors: { base: "#E8442E" } })).toThrow(WebGLUnavailableError)
    } finally {
      console.error = quiet
    }
  })
})
