import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { DeviceStage } from "./device-stage"
import { DeviceStatePill } from "./device-state-pill"
import { DeviceThumb } from "./device-thumb"
import { StageBadge } from "./stage-badge"
import { StageControls } from "./stage-controls"
import { isKeyboardMode, keyboardModeLabels, keyboardModes, stageControlsLabels } from "./stage-controls-state"
import { StageOverlay, type StageOverlayState } from "./stage-overlay"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(1)</script>"
const video = <video data-testid="feed" />
const overlay = <StageOverlay state="asleep" onWake={noop} />
const badge = <StageBadge driver="you" />
const controls = <StageControls onBack={noop} />

describe("DeviceStage", () => {
  test("is a labelled region with a screen of the device ratio inside the bezel", () => {
    const markup = html(
      <DeviceStage label="Phone screen" overlay={overlay} badge={badge} controls={controls}>
        {video}
      </DeviceStage>,
    )
    expect(markup).toContain('<section data-slot="device-stage" data-kind="phone" aria-label="Phone screen"')
    expect(markup).toContain("bg-stage text-stage-foreground")
    expect(markup).toContain('data-slot="device-frame"')
    expect(markup).toMatch(
      /data-slot="device-frame"[^>]*class="[^"]*w-fit[^"]*p-2\.5[^"]*"><div data-slot="device-screen"/,
    )
    expect(markup).toMatch(
      /data-slot="device-screen"[^>]*style="aspect-ratio:0\.46153\d+;width:min\(100cqw - 1\.25rem, 17\.5rem, \(100cqh - 1\.25rem\) \* 0\.461538\)"/,
    )
    expect(markup).toMatch(
      /data-slot="device-screen"[^>]*>.*<video data-testid="feed"><\/video><div data-slot="stage-overlay"/,
    )
    expect(markup).toContain('data-slot="device-stage-badge"')
    expect(markup).toContain('data-slot="device-stage-controls"')
  })

  test("draws a dotted floor and a shadow, a dark bezel capped in width, and floats the badge and the dock", () => {
    const phone = html(<DeviceStage label="Phone" badge={badge} controls={controls} />)
    expect(phone).toContain('data-slot="device-stage-dots"')
    expect(phone).toContain('data-slot="device-stage-shadow"')
    expect(phone).toContain("bg-bezel")
    expect(phone).toMatch(/data-slot="device-stage-badge" class="absolute[^"]*top-3.5/)
    expect(phone).toMatch(/data-slot="device-stage-controls" class="absolute[^"]*bottom-5/)
    expect(phone).toContain("pb-21")
    expect(html(<DeviceStage label="Tablet" kind="tablet" />)).toContain("27.5rem")
    expect(html(<DeviceStage label="Phone" />)).not.toContain("pb-21")
  })

  test("merges className and spreads native props", () => {
    const markup = html(<DeviceStage label="Phone" className="custom-stage" id="stage-1" />)
    expect(markup).toContain("custom-stage")
    expect(markup).toContain('id="stage-1"')
    expect(markup).not.toContain('data-slot="stage-overlay"')
  })

  test("tablets are landscape and the agent outline is on the frame", () => {
    const markup = html(<DeviceStage label="Tablet" kind="tablet" outline="agent" />)
    expect(markup).toContain("aspect-ratio:1.3333")
    expect(markup).toContain('data-outline="agent"')
    expect(markup).toContain("ring-agent")
    expect(markup).not.toContain('data-slot="device-stage-badge"')
    expect(markup).not.toContain('data-slot="device-stage-controls"')
  })
})

describe("StageOverlay", () => {
  const states: StageOverlayState[] = ["waking", "asleep", "sleeping", "failed", "connecting", "reconnecting"]

  test.each(states)("%s has a polite status with its title", (state) => {
    const markup = html(<StageOverlay state={state} onWake={noop} onRetry={noop} />)
    expect(markup).toContain(`data-slot="stage-overlay" data-state="${state}"`)
    expect(markup).toMatch(/role="status" aria-live="polite" aria-atomic="true"[^>]*><span>[^<]+<\/span>/)
  })

  test("only asleep offers Wake and only failed offers Retry", () => {
    const asleep = html(<StageOverlay state="asleep" onWake={noop} onRetry={noop} />)
    const failed = html(<StageOverlay state="failed" onWake={noop} onRetry={noop} error="Exited" />)
    const waking = html(<StageOverlay state="waking" onWake={noop} onRetry={noop} />)
    expect(asleep).toContain(">Wake<")
    expect(asleep).not.toContain(">Retry<")
    expect(failed).toContain(">Retry<")
    expect(failed).not.toContain(">Wake<")
    expect(failed).toContain('data-slot="stage-overlay-error"')
    expect(waking).not.toContain("<button")
  })

  test("the visible panel is a named part and the message is not read twice", () => {
    const markup = html(<StageOverlay state="connecting" className="custom-overlay" />)
    expect(markup).toContain('data-slot="stage-overlay-panel"')
    expect(markup).toContain("custom-overlay")
    expect(markup).toMatch(/data-slot="stage-overlay-message" aria-hidden="true"/)
  })

  test("reconnecting keeps the last frame visible behind a scrim", () => {
    expect(html(<StageOverlay state="reconnecting" />)).toContain("bg-scrim")
    expect(html(<StageOverlay state="connecting" />)).not.toContain("bg-scrim")
  })

  test("live renders no visible layer and an empty status", () => {
    const markup = html(<StageOverlay state="live" />)
    expect(markup).toContain('data-state="live"')
    expect(markup).not.toContain("bg-stage")
    expect(markup).toMatch(/role="status"[^>]*><\/p>/)
  })

  test("retrying shows a busy retry button", () => {
    expect(html(<StageOverlay state="failed" onRetry={noop} retrying />)).toContain('aria-busy="true"')
  })
})

describe("StageBadge", () => {
  test("agent badge names the agent with an outline", () => {
    const markup = html(<StageBadge driver="agent" agent="Errand runner" />)
    expect(markup).toContain('data-slot="stage-badge" data-driver="agent"')
    expect(markup).toContain("Agent · Errand runner is tapping")
    expect(markup).toContain("inset-ring-agent/60")
    expect(markup).toContain('role="status"')
  })

  test("the title follows custom text and is dropped for rich children", () => {
    expect(html(<StageBadge driver="you">Shared</StageBadge>)).toContain('title="Shared"')
    const rich = html(
      <StageBadge driver="agent" agent="Errand runner">
        <b>Rich</b>
      </StageBadge>,
    )
    expect(rich).not.toContain("title=")
    expect(rich).not.toContain("Errand runner")
  })

  test("you badge and no outline", () => {
    const markup = html(<StageBadge driver="you" outline={false} />)
    expect(markup).toContain("You are in control")
    expect(markup).not.toContain("inset-ring")
  })

  test("strips bidi and control characters from the agent name", () => {
    const markup = html(<StageBadge driver="agent" agent={"\u202Eevil\u202C\u0007"} />)
    expect(markup).toContain("Agent · evil is tapping")
    expect(markup).not.toContain("\u202E")
    expect(markup).not.toContain("\u202C")
  })
})

describe("keyboard modes", () => {
  test("one vocabulary for the dock and the inspector", () => {
    expect(keyboardModes).toEqual(["device", "passthrough"])
    expect(keyboardModeLabels.passthrough).toBe(stageControlsLabels.keyboard)
    expect(isKeyboardMode("passthrough")).toBe(true)
    expect(isKeyboardMode("device")).toBe(true)
    expect(isKeyboardMode("hardware")).toBe(false)
    expect(isKeyboardMode("")).toBe(false)
  })
})

describe("StageControls", () => {
  test("is a labelled toolbar of named icon buttons", () => {
    const markup = html(
      <StageControls onBack={noop} onHome={noop} onRecents={noop} onSoundChange={noop} onPower={noop} />,
    )
    expect(markup).toContain('role="toolbar"')
    expect(markup).toContain('aria-label="Device controls"')
    for (const name of ["Back", "Home", "Recents", "Sound", "More controls"]) {
      expect(markup).toContain(`aria-label="${name}"`)
    }
    expect(markup).toContain('aria-pressed="true"')
    expect(markup).toContain('aria-haspopup="menu"')
    expect(markup).toContain('role="separator"')
    expect(markup.match(/<button[^>]*disabled=""/g)).toBeNull()
  })

  test("muted sound is not pressed", () => {
    expect(html(<StageControls sound={false} onSoundChange={noop} />)).toContain('aria-pressed="false"')
  })

  test("controls without a handler are disabled, reasons are described", () => {
    const markup = html(<StageControls onHome={noop} disabledReasons={{ home: "The agent is driving" }} />)
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Back"/)
    expect(markup).toContain('aria-description="The agent is driving"')
    expect(markup).toContain('title="Home: The agent is driving"')
  })

  test("a dock reason disables every control", () => {
    const markup = html(<StageControls onBack={noop} onHome={noop} onPower={noop} disabledReason="Asleep" />)
    expect(markup.match(/disabled=""/g)?.length).toBe(5)
  })

  test("labels can be translated and the direction is passed to the toolbar", () => {
    const markup = html(<StageControls dir="rtl" labels={{ back: "رجوع" }} />)
    expect(markup).toContain('aria-label="رجوع"')
    expect(markup).toContain('dir="rtl"')
  })
})

describe("DeviceThumb", () => {
  test("labelled thumbs are images named with their state", () => {
    const markup = html(<DeviceThumb label="Phone" state="asleep" src="blob:shot" />)
    expect(markup).toContain('role="img" aria-label="Phone, Asleep"')
    expect(markup).not.toContain("<img")
  })

  test("online thumbs show the screenshot, decorative ones are hidden", () => {
    const markup = html(<DeviceThumb kind="tablet" src="blob:shot" />)
    expect(markup).toContain('<img src="blob:shot" alt=""')
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain("aspect-4/3")
  })
})

describe("DeviceStatePill", () => {
  test.each([
    ["asleep", "Asleep", false],
    ["waking", "Waking up", true],
    ["online", "Online", false],
    ["sleeping", "Going to sleep", true],
    ["failed", "Failed", false],
  ] as const)("%s", (state, label, moving) => {
    const markup = html(<DeviceStatePill state={state} />)
    expect(markup).toContain(`data-slot="device-state-pill" data-state="${state}"`)
    expect(markup).toContain(`>${label}</span>`)
    expect(markup).toContain('data-slot="status-dot"')
    expect(markup.includes("animate-pulse")).toBe(moving)
  })
})

describe("Hostile text", () => {
  test("is escaped everywhere", () => {
    const markup = html(
      <>
        <DeviceStage label={hostile} />
        <StageOverlay state="failed" title={hostile} error={hostile} description={hostile} />
        <StageBadge driver="agent" agent={hostile} />
        <StageControls labels={{ back: hostile }} disabledReason={hostile} />
        <DeviceThumb label={hostile} />
        <DeviceStatePill state="online" label={hostile} />
      </>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
