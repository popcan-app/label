import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { DeviceInspector, type DeviceInspectorProps } from "./device-inspector"
import { emptyNewDevice, NewDeviceForm, type NewDeviceFormProps } from "./new-device-form"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(2)</script>"

const inspector = (props: Partial<DeviceInspectorProps> = {}) =>
  html(
    <DeviceInspector
      mode="on-demand"
      onModeChange={noop}
      idleTimeout={900}
      onIdleTimeoutChange={noop}
      screenOff={false}
      onScreenOffChange={noop}
      economy
      onEconomyChange={noop}
      control="agent"
      onControlChange={noop}
      {...props}
    />,
  )

const detailsNode = <div data-testid="details" />

const radioGroups = (markup: string) => markup.match(/<div[^>]*role="radiogroup"[^>]*>/g) ?? []

describe("DeviceInspector", () => {
  test("groups mode, idle, switches and control", () => {
    const markup = inspector()
    expect(markup).toMatch(/^<div data-slot="device-inspector"/)
    expect(markup.match(/data-slot="inspector-group"/g)?.length).toBe(2)
    expect(radioGroups(markup).length).toBe(3)
    expect(markup.match(/role="switch"/g)?.length).toBe(2)
    expect(markup).toContain(">15 min<")
    expect(markup).toMatch(/role="radio" aria-checked="true"[^>]*value="900"/)
    expect(markup).toMatch(/role="radio" aria-checked="true"[^>]*value="agent"/)
    expect(markup).not.toContain('role="status"')
    expect(radioGroups(markup).every((group) => /aria-labelledby="[^"]+-label"/.test(group))).toBe(true)
    expect(markup).toMatch(/role="switch"[^>]*aria-labelledby="[^"]+-label"/)
  })

  test("keyboard mode is a row only with a handler, says why it is off and translates", () => {
    expect(inspector()).not.toContain(">Keyboard<")
    const markup = inspector({ keyboardMode: "passthrough", onKeyboardModeChange: noop })
    expect(radioGroups(markup).length).toBe(4)
    expect(markup).toContain(">Keyboard<")
    expect(markup).toContain(">On-screen<")
    expect(markup).toMatch(/role="radio" aria-checked="true"[^>]*value="passthrough"/)
    expect(radioGroups(markup)[3]).not.toContain("data-disabled")
    const off = inspector({ onKeyboardModeChange: noop, keyboardDisabledReason: "The device is asleep" })
    expect(off).toContain("The device is asleep")
    expect(radioGroups(off)[3]).toContain("data-disabled")
    expect(radioGroups(off)[3]).toMatch(/aria-describedby="[^"]+-description"/)
    const translated = inspector({
      onKeyboardModeChange: noop,
      text: { keyboard: "Tastatur", keyboardModes: { device: "Bildschirm", passthrough: "Deine" } },
    })
    expect(translated).toContain(">Tastatur<")
    expect(translated).toContain(">Bildschirm<")
  })

  test("idle is disabled for always-on devices and says why", () => {
    const markup = inspector({ mode: "always-on" })
    expect(markup).toContain("Always-on devices never sleep.")
    const idle = radioGroups(markup)[1] ?? ""
    expect(idle).toContain("data-disabled")
    expect(radioGroups(inspector())[1]).not.toContain("data-disabled")
  })

  test("eco devices sleep too", () => {
    expect(radioGroups(inspector({ mode: "eco" }))[1]).not.toContain("data-disabled")
  })

  test("offers eco, always and demand in that order, or the modes asked for", () => {
    const markup = inspector()
    const eco = markup.indexOf(">Eco<")
    const always = markup.indexOf(">Always<")
    const demand = markup.indexOf(">Demand<")
    expect(eco).toBeGreaterThan(-1)
    expect(eco).toBeLessThan(always)
    expect(always).toBeLessThan(demand)
    const two = inspector({ modes: ["always-on", "on-demand"] })
    expect(two).not.toContain(">Eco<")
    expect(inspector({ modes: ["always-on"], mode: "eco" })).toContain(">Eco<")
  })

  test("leaves out the rows it has no handler for and places details and children", () => {
    const markup = html(
      <DeviceInspector mode="eco" onModeChange={noop} control="you" onControlChange={noop} details={detailsNode}>
        <section data-testid="between" />
      </DeviceInspector>,
    )
    expect(radioGroups(markup).length).toBe(2)
    expect(markup).not.toContain('role="switch"')
    const details = markup.indexOf('data-testid="details"')
    const between = markup.indexOf('data-testid="between"')
    const control = markup.indexOf(">Who drives<")
    expect(details).toBeGreaterThan(markup.indexOf(">Mode<"))
    expect(between).toBeGreaterThan(details)
    expect(control).toBeGreaterThan(between)
  })

  test("a custom idle value is offered", () => {
    expect(inspector({ idleTimeout: 2700 })).toContain(">45 min<")
  })

  test("control locks with a reason", () => {
    const markup = inspector({ controlDisabledReason: "An agent run holds it" })
    expect(markup).toContain("An agent run holds it")
    expect(radioGroups(markup)[2]).toContain("data-disabled")
  })

  test("retry note is a status message with escaped reason", () => {
    const markup = inspector({ retry: { attempts: 2, reason: hostile, nextAttemptAt: 0 }, onRetryNow: noop })
    expect(markup).toContain('role="status"')
    expect(markup).toContain("Try now")
    expect(markup).toContain("2 tries")
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  test("disabled disables every control", () => {
    const markup = inspector({ disabled: true })
    expect(radioGroups(markup).every((group) => group.includes("data-disabled"))).toBe(true)
    expect(markup.match(/role="switch"[^>]*disabled=""/g)?.length).toBe(2)
  })
})

const versions = [
  { value: "16", label: "Android 16" },
  { value: "15", label: "Android 15" },
]

const form = (props: Partial<NewDeviceFormProps> = {}) =>
  html(<NewDeviceForm versions={versions} onSubmit={noop} onCancel={noop} {...props} />)

describe("NewDeviceForm", () => {
  test("default values pick the first available version", () => {
    expect(emptyNewDevice(versions)).toEqual({ name: "", mode: "on-demand", version: "16", economy: false })
    expect(
      emptyNewDevice([
        { value: "x", label: "X", disabled: true },
        { value: "y", label: "Y" },
      ]).version,
    ).toBe("y")
    expect(emptyNewDevice([]).version).toBe("")
  })

  test("labels every control and links the name field", () => {
    const markup = form()
    expect(markup).toMatch(/^<form data-slot="new-device-form" noValidate=""/)
    expect(markup).toContain('name="name"')
    expect(markup).toContain('maxLength="64"')
    expect(markup).toContain('required=""')
    expect(markup.match(/role="radiogroup"/g)?.length).toBe(2)
    expect(markup).toContain('data-slot="segmented-control"')
    expect(markup).toContain('role="switch"')
    expect(markup).toContain('type="submit"')
    expect(markup).toContain(">Cancel<")
  })

  test("hides the version choice when there is one version and lists many as radios", () => {
    expect(form({ versions: [{ value: "16", label: "Android 16" }] })).not.toContain("System version")
    const many = form({ versions: Array.from({ length: 6 }, (_, i) => ({ value: String(i), label: `V${i}` })) })
    expect(many).not.toContain('data-slot="segmented-control"')
    expect(many.match(/data-slot="radio-group-item"/g)?.length).toBe(9)
  })

  test("errors are linked, invalid and escaped", () => {
    const markup = form({ errors: { name: "Give it a name", form: hostile } })
    expect(markup).toMatch(/aria-describedby="[^"]*-error"/)
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toContain("Give it a name")
    expect(markup).toContain('data-slot="new-device-form-error"')
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  test("pending disables the fieldset and busies the submit button", () => {
    const markup = form({ pending: true })
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toMatch(/<fieldset disabled=""/)
    expect(markup).toMatch(/<button[^>]*type="submit"[^>]*disabled=""[^>]*aria-busy="true"/)
  })

  test("controlled values render", () => {
    const markup = form({ value: { name: "Work phone", mode: "always-on", version: "15", economy: true } })
    expect(markup).toContain('value="Work phone"')
    expect(markup).toMatch(/role="radio" aria-checked="true"[^>]*value="always-on"/)
    expect(markup).toMatch(/role="radio" aria-checked="true"[^>]*value="15"/)
    expect(markup).toMatch(/role="switch" aria-checked="true"/)
  })
})
