import { describe, expect, test } from "bun:test"
import { clipText, maskText, otpCountdown, ringDash, splitOtp, visibleCount } from "./vault"

describe("otpCountdown", () => {
  const issuedAt = 1_764_000_000_000
  const cases: [string, { period: number; issuedAt: number; now: number }, { seconds: number; expired: boolean }][] = [
    ["just issued", { period: 30, issuedAt, now: issuedAt }, { seconds: 30, expired: false }],
    ["midway", { period: 30, issuedAt, now: issuedAt + 12_000 }, { seconds: 18, expired: false }],
    ["rounds partial seconds up", { period: 30, issuedAt, now: issuedAt + 29_001 }, { seconds: 1, expired: false }],
    ["at the end", { period: 30, issuedAt, now: issuedAt + 30_000 }, { seconds: 0, expired: true }],
    ["after the end", { period: 30, issuedAt, now: issuedAt + 90_000 }, { seconds: 0, expired: true }],
    [
      "clock behind issue time clamps to the period",
      { period: 30, issuedAt, now: issuedAt - 5_000 },
      { seconds: 30, expired: false },
    ],
    ["sixty second period", { period: 60, issuedAt, now: issuedAt + 15_000 }, { seconds: 45, expired: false }],
    ["zero period", { period: 0, issuedAt, now: issuedAt }, { seconds: 0, expired: true }],
    ["negative period", { period: -30, issuedAt, now: issuedAt }, { seconds: 0, expired: true }],
    ["huge period", { period: 1e12, issuedAt, now: issuedAt }, { seconds: 0, expired: true }],
    ["NaN now", { period: 30, issuedAt, now: Number.NaN }, { seconds: 0, expired: true }],
    [
      "infinite issuedAt",
      { period: 30, issuedAt: Number.POSITIVE_INFINITY, now: issuedAt },
      { seconds: 0, expired: true },
    ],
  ]
  for (const [name, input, want] of cases) {
    test(name, () => {
      const got = otpCountdown(input)
      expect(got.seconds).toBe(want.seconds)
      expect(got.expired).toBe(want.expired)
      expect(got.fraction).toBeGreaterThanOrEqual(0)
      expect(got.fraction).toBeLessThanOrEqual(1)
    })
  }

  test("fraction follows the time left", () => {
    expect(otpCountdown({ period: 30, issuedAt, now: issuedAt + 15_000 }).fraction).toBeCloseTo(0.5)
    expect(otpCountdown({ period: 30, issuedAt, now: issuedAt }).fraction).toBe(1)
  })
})

describe("ringDash", () => {
  test("maps the fraction to a dash offset", () => {
    const full = ringDash(1, 8)
    expect(full.length).toBeCloseTo(2 * Math.PI * 8)
    expect(full.offset).toBe(0)
    expect(ringDash(0, 8).offset).toBeCloseTo(full.length)
    expect(ringDash(0.25, 8).offset).toBeCloseTo(full.length * 0.75)
  })

  test("clamps hostile input", () => {
    expect(ringDash(5, 8).offset).toBe(0)
    expect(ringDash(-1, 8).offset).toBeCloseTo(2 * Math.PI * 8)
    expect(ringDash(Number.NaN, 8).offset).toBeCloseTo(2 * Math.PI * 8)
    expect(ringDash(0.5, -3)).toEqual({ length: 0, offset: 0 })
  })
})

describe("splitOtp", () => {
  const cases: [string, string, string[], boolean][] = [
    ["six digits", "482113", ["482", "113"], true],
    ["eight digits", "48211390", ["4821", "1390"], true],
    ["spaces and dashes are ignored", "482 113", ["482", "113"], true],
    ["leading zeros survive", "000123", ["000", "123"], true],
    ["seven digits are shown but invalid", "4821139", ["4821", "139"], false],
    ["empty", "", [], false],
    ["letters only", "abcdef", [], false],
    ["too long", "12345678901", [], false],
    ["html-looking", "<img src=x>", [], false],
    ["bidi controls around digits", "‮482113‬", ["482", "113"], true],
  ]
  for (const [name, input, groups, valid] of cases) {
    test(name, () => {
      expect(splitOtp(input)).toEqual({ groups, valid })
    })
  }

  test("stops scanning a huge input early", () => {
    expect(splitOtp("1".repeat(1_000_000)).valid).toBe(false)
  })
})

describe("maskText", () => {
  test("never depends on the secret and stays bounded", () => {
    expect(maskText()).toBe("•".repeat(12))
    expect(maskText(4)).toBe("••••")
    expect(maskText(0)).toBe("•")
    expect(maskText(-5)).toBe("•")
    expect(maskText(10_000)).toHaveLength(64)
    expect(maskText(Number.NaN)).toHaveLength(12)
  })
})

describe("clipText", () => {
  test("clips to the limit", () => {
    expect(clipText("abcdef", 3)).toEqual({ text: "abc", clipped: true })
    expect(clipText("abc", 3)).toEqual({ text: "abc", clipped: false })
    expect(clipText("abc", Number.NaN)).toEqual({ text: "", clipped: true })
    expect(clipText("", 0)).toEqual({ text: "", clipped: false })
  })
})

describe("visibleCount", () => {
  const cases: [
    string,
    number,
    { maxItems: number; expanded: boolean; cap: number },
    { shown: number; hidden: number },
  ][] = [
    ["fits", 3, { maxItems: 5, expanded: false, cap: 200 }, { shown: 3, hidden: 0 }],
    ["collapsed", 10, { maxItems: 5, expanded: false, cap: 200 }, { shown: 5, hidden: 5 }],
    ["expanded", 10, { maxItems: 5, expanded: true, cap: 200 }, { shown: 10, hidden: 0 }],
    ["expanded past the cap", 500, { maxItems: 5, expanded: true, cap: 200 }, { shown: 200, hidden: 300 }],
    ["maxItems above the cap", 500, { maxItems: 1000, expanded: false, cap: 200 }, { shown: 200, hidden: 300 }],
    ["zero items", 0, { maxItems: 5, expanded: false, cap: 200 }, { shown: 0, hidden: 0 }],
    ["negative maxItems", 4, { maxItems: -1, expanded: false, cap: 200 }, { shown: 0, hidden: 4 }],
    ["NaN maxItems", 4, { maxItems: Number.NaN, expanded: false, cap: 200 }, { shown: 0, hidden: 4 }],
  ]
  for (const [name, total, options, want] of cases) {
    test(name, () => {
      expect(visibleCount(total, options)).toEqual(want)
    })
  }
})
