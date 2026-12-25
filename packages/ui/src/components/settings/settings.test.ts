import { describe, expect, test } from "bun:test"
import {
  capabilitiesOf,
  checkPassword,
  formatAgo,
  formatDay,
  formatMoney,
  groupCapabilities,
  groupState,
  hasProblems,
  isExpired,
  parseBudget,
  riskyOf,
  toggleGroup,
  toggleId,
  type BudgetParse,
  type CapabilityDef,
  type PasswordProblems,
  type PasswordValues,
  type RelativeText,
} from "./settings"

const catalog: CapabilityDef[] = [
  { id: "screen", label: "See screens", group: "devices" },
  { id: "input", label: "Act", group: "devices", risky: true },
  { id: "skills.run", label: "Run skills", group: "skills" },
  { id: "vault.read", label: "Read vault", group: "vault", risky: true },
  { id: "screen", label: "Duplicate", group: "skills" },
  { id: "notify", label: "Notify", group: "other" },
]

describe("groupCapabilities", () => {
  test("groups in first-appearance order and drops duplicates", () => {
    const groups = groupCapabilities(catalog)
    expect(groups.map((group) => group.id)).toEqual(["devices", "skills", "vault", "other"])
    expect(groups[1]?.items.map((item) => item.id)).toEqual(["skills.run"])
    expect(groups[0]?.label).toBe("devices")
  })

  test("named groups come first in their order with their labels, empty ones are dropped", () => {
    const groups = groupCapabilities(catalog, [
      { id: "vault", label: "Vault" },
      { id: "empty", label: "Empty" },
      { id: "devices", label: "Devices" },
    ])
    expect(groups.map((group) => group.label)).toEqual(["Vault", "Devices", "skills", "other"])
  })

  test("empty catalog", () => {
    expect(groupCapabilities([])).toEqual([])
  })

  test("group selection and toggling", () => {
    const devices = groupCapabilities(catalog)[0]
    if (!devices) throw new Error("missing group")
    expect(groupState(devices, [])).toBe(false)
    expect(groupState(devices, ["input"])).toBe("indeterminate")
    expect(groupState(devices, ["input", "screen", "notify"])).toBe(true)
    expect(toggleGroup(devices, ["notify", "input"])).toEqual(["notify", "input", "screen"])
    expect(toggleGroup(devices, ["notify", "input", "screen"])).toEqual(["notify"])
  })

  test("toggleId", () => {
    expect(toggleId(["a"], "b", true)).toEqual(["a", "b"])
    expect(toggleId(["a", "b"], "a", false)).toEqual(["b"])
    expect(toggleId(["a"], "a", true)).toEqual(["a"])
  })
})

describe("capabilitiesOf", () => {
  test("follows catalog order and marks unknown ids risky", () => {
    const result = capabilitiesOf(["vault.read", "mystery", "screen"], catalog)
    expect(result.map((item) => item.id)).toEqual(["screen", "vault.read", "mystery"])
    expect(result[0]?.label).toBe("See screens")
    expect(result[2]).toEqual({ id: "mystery", label: "mystery", group: "", risky: true })
  })

  test("riskyOf", () => {
    expect(riskyOf(["screen", "input", "zzz"], catalog).map((item) => item.id)).toEqual(["input", "zzz"])
    expect(riskyOf([], catalog)).toEqual([])
  })
})

const relativeText: RelativeText = {
  never: "Never",
  justNow: "Just now",
  minutesAgo: (count) => `${count} min ago`,
  hoursAgo: (count) => `${count} h ago`,
  daysAgo: (count) => `${count} d ago`,
  noExpiry: "Never expires",
  expired: "Expired",
  expiresInMinutes: (count) => `Expires in ${count} min`,
  expiresInHours: (count) => `Expires in ${count} h`,
  expiresInDays: (count) => `Expires in ${count} d`,
}

describe("relative time", () => {
  const now = 1_800_000_000_000
  test.each([
    [null, "Never"],
    [undefined, "Never"],
    [Number.NaN, "Never"],
    [now, "Just now"],
    [now + 60_000, "Just now"],
    [now - 59_999, "Just now"],
    [now - 5 * 60_000, "5 min ago"],
    [now - 3 * 3_600_000, "3 h ago"],
    [now - 2 * 86_400_000 - 1, "2 d ago"],
  ])("formatAgo(%p)", (then, expected) => {
    expect(formatAgo(then, now, relativeText)).toBe(expected)
  })

  test("isExpired", () => {
    expect(isExpired(null, now)).toBe(false)
    expect(isExpired(now, now)).toBe(true)
    expect(isExpired(now + 1, now)).toBe(false)
    expect(isExpired(now + 1, Number.NaN)).toBe(true)
  })

  test("formatDay is fixed to a locale and time zone", () => {
    expect(formatDay(Date.UTC(2026, 10, 2, 23, 30))).toBe("Nov 2, 2026")
    expect(formatDay(Date.UTC(2026, 10, 2, 23, 30), { timeZone: "Asia/Tokyo" })).toBe("Nov 3, 2026")
    expect(formatDay(Number.NaN)).toBe("")
    expect(formatDay(1e20)).toBe("")
    expect(formatDay(0, { timeZone: "Not/AZone" })).toBe("1970-01-01")
  })
})

describe("money and budgets", () => {
  test.each([
    [14.82, "$14.82"],
    [0, "$0.00"],
    [1234.5, "$1,234.50"],
    [Number.NaN, "$0.00"],
    [-3, "-$3.00"],
  ])("formatMoney(%p)", (amount, expected) => {
    expect(formatMoney(amount)).toBe(expected)
  })

  test("formatMoney with another currency and a broken one", () => {
    expect(formatMoney(2, { currency: "EUR", locale: "en-US" })).toBe("€2.00")
    expect(formatMoney(2, { currency: "not a currency" })).toBe("2.00")
  })

  test.each<[string, BudgetParse]>([
    ["", { ok: true, value: null }],
    ["  ", { ok: true, value: null }],
    ["25", { ok: true, value: 25 }],
    ["2.5", { ok: true, value: 2.5 }],
    ["0.75", { ok: true, value: 0.75 }],
    [".5", { ok: true, value: 0.5 }],
    ["999999999.99", { ok: true, value: 999_999_999.99 }],
    ["1000000000", { ok: false }],
    ["2.", { ok: false }],
    [".", { ok: false }],
    ["2.555", { ok: false }],
    ["-2", { ok: false }],
    ["1e3", { ok: false }],
    ["2,50", { ok: false }],
    ["Infinity", { ok: false }],
    ["NaN", { ok: false }],
    ["１２", { ok: false }],
    ["1".repeat(100), { ok: false }],
  ])("parseBudget(%p)", (input, expected) => {
    expect(parseBudget(input)).toEqual(expected)
  })
})

describe("checkPassword", () => {
  const ok = { current: "old password here", next: "a long new phrase", confirm: "a long new phrase" }
  test("accepts a good change", () => {
    expect(checkPassword(ok)).toEqual({})
    expect(hasProblems(checkPassword(ok))).toBe(false)
  })

  test.each<[PasswordValues, PasswordProblems]>([
    [{ ...ok, current: "" }, { current: "required" }],
    [{ ...ok, next: "", confirm: "" }, { next: "required" }],
    [{ ...ok, next: "short", confirm: "short" }, { next: "short" }],
    [{ ...ok, next: ok.current, confirm: ok.current }, { next: "same" }],
    [{ ...ok, confirm: "different" }, { confirm: "mismatch" }],
    [{ ...ok, next: "x".repeat(300), confirm: "x".repeat(300) }, { next: "long" }],
    [{ ...ok, next: "x".repeat(5000), confirm: "x".repeat(5000) }, { next: "long" }],
  ])("%#", (values, expected) => {
    expect(checkPassword(values)).toEqual(expected)
  })

  test("counts code points, not UTF-16 units", () => {
    const emoji = "😀".repeat(6)
    expect(checkPassword({ current: "", next: emoji, confirm: emoji }, { requireCurrent: false })).toEqual({
      next: "short",
    })
    expect(
      checkPassword({ current: "", next: emoji, confirm: emoji }, { minLength: 6, requireCurrent: false }),
    ).toEqual({})
  })

  test("current may be skipped", () => {
    expect(checkPassword({ ...ok, current: "" }, { requireCurrent: false })).toEqual({})
  })
})
