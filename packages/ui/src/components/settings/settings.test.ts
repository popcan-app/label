import { describe, expect, test } from "bun:test"
import { tokenListLabels } from "./token-list"
import {
  capabilitiesOf,
  checkNewToken,
  checkPassword,
  formatAgo,
  formatDay,
  formatExpiry,
  formatMoney,
  groupCapabilities,
  groupState,
  hasProblems,
  isExpired,
  parseBudget,
  parseSecretRef,
  riskyOf,
  secretRefLimits,
  toggleGroup,
  toggleId,
  type BudgetParse,
  type CapabilityDef,
  type PasswordProblems,
  type PasswordValues,
} from "./settings"

describe("parseSecretRef", () => {
  const cases: [string, ReturnType<typeof parseSecretRef>][] = [
    ["env:OPENAI_KEY", { ok: true, kind: "env", target: "OPENAI_KEY" }],
    ["  env:_KEY1  ", { ok: true, kind: "env", target: "_KEY1" }],
    ["env:a", { ok: true, kind: "env", target: "a" }],
    ["file:/run/secrets/provider", { ok: true, kind: "file", target: "/run/secrets/provider" }],
    ["file:/etc/popcan/key with space", { ok: true, kind: "file", target: "/etc/popcan/key with space" }],
    ["", { ok: false, error: "empty" }],
    ["   ", { ok: false, error: "empty" }],
    ["sk-live-0123456789abcdef", { ok: false, error: "no-scheme" }],
    [":KEY", { ok: false, error: "no-scheme" }],
    ["ENV:KEY", { ok: false, error: "unknown-scheme" }],
    ["vault:key", { ok: false, error: "unknown-scheme" }],
    ["https://example.com/key", { ok: false, error: "unknown-scheme" }],
    ["env:", { ok: false, error: "env-name" }],
    ["env:1KEY", { ok: false, error: "env-name" }],
    ["env:KEY-NAME", { ok: false, error: "env-name" }],
    ["env:KEY NAME", { ok: false, error: "env-name" }],
    ["env:$(rm -rf /)", { ok: false, error: "env-name" }],
    ["env:КЛЮЧ", { ok: false, error: "env-name" }],
    ["file:", { ok: false, error: "file-path" }],
    ["file:/", { ok: false, error: "file-path" }],
    ["file:relative/key", { ok: false, error: "file-path" }],
    ["file:/run/secrets/", { ok: false, error: "file-path" }],
    ["file:/run/../etc/shadow", { ok: false, error: "file-traversal" }],
    ["file:/..", { ok: false, error: "file-traversal" }],
    ["env:KEY\u0000", { ok: false, error: "control" }],
    ["env:KEY‮", { ok: false, error: "control" }],
    ["file:/run/​key", { ok: false, error: "control" }],
    ["env:KEY\nfile:/x", { ok: false, error: "control" }],
    ["<script>alert(1)</script>", { ok: false, error: "no-scheme" }],
  ]
  test.each(cases)("%p", (input, expected) => {
    expect(parseSecretRef(input)).toEqual(expected)
  })

  test("caps length before scanning", () => {
    expect(parseSecretRef(`file:/${"a".repeat(secretRefLimits.maxLength)}`)).toEqual({ ok: false, error: "too-long" })
    expect(parseSecretRef(`env:${"A".repeat(secretRefLimits.envNameMaxLength + 1)}`)).toEqual({
      ok: false,
      error: "env-name",
    })
    expect(parseSecretRef(" ".repeat(5_000_000))).toEqual({ ok: false, error: "too-long" })
  })
})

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
    expect(formatAgo(then, now, tokenListLabels.relativeText)).toBe(expected)
  })

  test.each([
    [null, "Never expires"],
    [Number.POSITIVE_INFINITY, "Never expires"],
    [now, "Expired"],
    [now - 1, "Expired"],
    [now + 1, "Expires in 1 min"],
    [now + 90 * 60_000, "Expires in 2 h"],
    [now + 21 * 86_400_000, "Expires in 21 d"],
  ])("formatExpiry(%p)", (at, expected) => {
    expect(formatExpiry(at, now, tokenListLabels.relativeText)).toBe(expected)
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

describe("checkNewToken", () => {
  const good = { name: "home-automation", capabilities: ["screen"], scope: { mode: "all" as const }, expiry: "30" }
  test("good values pass", () => {
    expect(checkNewToken(good)).toEqual({})
  })
  test("reports every problem at once", () => {
    expect(checkNewToken({ name: "   ", capabilities: [], scope: { mode: "some", ids: [] }, expiry: "" })).toEqual({
      name: "required",
      capabilities: "none",
      scope: "none",
    })
  })
  test("long names", () => {
    expect(checkNewToken({ ...good, name: "n".repeat(65) })).toEqual({ name: "long" })
    expect(checkNewToken({ ...good, name: "n".repeat(10) }, 8)).toEqual({ name: "long" })
  })
})
