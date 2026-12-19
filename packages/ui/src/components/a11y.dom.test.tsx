import { click, mount, settle, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, jest, test } from "bun:test"
import { act, useEffect } from "react"
import { AppWindow } from "./app-window"
import { Announce, LiveAnnouncer, useAnnouncer } from "./live-announcer"
import { Toast, ToastProvider, ToastViewport } from "./toast"

let mounted: Mounted | undefined

afterEach(async () => {
  jest.useRealTimers()
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

function toasts(): string[] {
  return [...document.querySelectorAll('[data-slot="toast"]')].map((toast) => toast.textContent ?? "")
}

describe("Toast", () => {
  test("a passing toast leaves after its time, a persistent one stays and can be closed", async () => {
    jest.useFakeTimers()
    mounted = await mount(
      <ToastProvider duration={1000}>
        <Toast defaultOpen title="Passing" />
        <Toast defaultOpen title="Staying" persistent />
        <ToastViewport />
      </ToastProvider>,
    )
    expect(toasts()).toEqual(["Passing", "StayingClose"])
    await act(async () => {
      jest.advanceTimersByTime(60_000)
    })
    expect(toasts()).toEqual(["StayingClose"])
  })

  test("a persistent provider keeps every toast and gives each a Close button", async () => {
    jest.useFakeTimers()
    mounted = await mount(
      <ToastProvider persistent duration={1000}>
        <Toast defaultOpen title="One" />
        <ToastViewport />
      </ToastProvider>,
    )
    await act(async () => {
      jest.advanceTimersByTime(60_000)
    })
    expect(document.querySelector('[data-slot="toast"]')?.getAttribute("data-persistent")).toBe("true")
    expect(document.querySelector('[data-slot="toast-close"]')?.getAttribute("aria-label")).toBe("Close")
  })
})

const sideContent = <p>side</p>
const inspectContent = <p>inspect</p>

describe("AppWindow", () => {
  test("a skip link targets the focusable main region and panel toggles expand their panel", async () => {
    mounted = await mount(
      <AppWindow sidebar={sideContent} inspector={inspectContent}>
        <p>content</p>
      </AppWindow>,
    )
    const skip = document.querySelector<HTMLAnchorElement>('[data-slot="app-window-skip"]')
    const main = document.querySelector("main")
    expect(skip?.getAttribute("href")).toBe(`#${main?.id ?? "-"}`)
    expect(main?.tabIndex).toBe(-1)
    if (!skip) throw new Error("no skip link")
    await click(skip)
    expect(document.activeElement).toBe(main)
    expect(window.location.hash).toBe("")
    const toggle = document.querySelector<HTMLButtonElement>('[aria-controls$="-sidebar"]')
    if (!toggle) throw new Error("no sidebar toggle")
    const aside = document.getElementById(toggle.getAttribute("aria-controls") ?? "")
    expect(aside?.hasAttribute("data-open")).toBe(false)
    await click(toggle)
    await settle()
    expect(toggle.getAttribute("aria-expanded")).toBe("true")
    expect(aside?.getAttribute("data-open")).toBe("true")
  })
})

let captured: ReturnType<typeof useAnnouncer> | undefined

function Capture() {
  const announcer = useAnnouncer()
  useEffect(() => {
    captured = announcer
  }, [announcer])
  return null
}

function region(kind: "polite" | "assertive"): HTMLElement {
  const found = document.querySelector<HTMLElement>(`[data-slot="live-announcer-${kind}"]`)
  if (!found) throw new Error(`no ${kind} region`)
  return found
}

async function say(text: string, politeness?: "polite" | "assertive") {
  await act(async () => captured?.announce(text, politeness))
}

describe("LiveAnnouncer", () => {
  test("keeps two empty live regions from the start and fills them on demand", async () => {
    jest.useFakeTimers()
    mounted = await mount(
      <LiveAnnouncer interval={500}>
        <Capture />
      </LiveAnnouncer>,
    )
    expect(region("polite").getAttribute("aria-live")).toBe("polite")
    expect(region("polite").getAttribute("role")).toBe("status")
    expect(region("assertive").getAttribute("aria-live")).toBe("assertive")
    expect(region("polite").textContent).toBe("")
    await say("Saved")
    await say("Saved")
    await say("Uploaded")
    await say("Offline", "assertive")
    expect(region("polite").textContent).toBe("Saved")
    expect(region("assertive").textContent).toBe("Offline")
    await act(async () => {
      jest.advanceTimersByTime(500)
    })
    expect(region("polite").textContent).toBe("Uploaded")
    expect(region("assertive").textContent).toBe("")
    await act(async () => {
      jest.advanceTimersByTime(500)
    })
    expect(region("polite").textContent).toBe("")
  })

  test("Announce speaks when its message changes", async () => {
    mounted = await mount(
      <LiveAnnouncer>
        <Announce message="3 new messages" />
      </LiveAnnouncer>,
    )
    expect(region("polite").textContent).toBe("3 new messages")
  })

  test("without a provider announcing does nothing", async () => {
    captured = undefined
    mounted = await mount(<Capture />)
    await say("lost")
    expect(document.querySelector('[data-slot="live-announcer"]')).toBeNull()
  })
})
