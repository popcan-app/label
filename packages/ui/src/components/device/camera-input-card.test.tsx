import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { CameraInputCard, type CameraInputCardProps } from "./camera-input-card"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>"

function card(patch: Partial<CameraInputCardProps> = {}) {
  return html(
    <CameraInputCard
      mode="test-card"
      status="idle"
      onModeChange={noop}
      onCameraChange={noop}
      onChooseFile={noop}
      onStart={noop}
      onStop={noop}
      {...patch}
    />,
  )
}

describe("CameraInputCard", () => {
  test("shows status text, every mode and the camera choice", () => {
    const markup = card()
    expect(markup).toContain('data-slot="camera-input-card"')
    expect(markup).toContain('data-status="idle"')
    expect(markup).toContain("Idle")
    for (const label of ["Test card", "No picture", "File", "Your camera", "Front", "Back"]) {
      expect(markup).toContain(label)
    }
    expect(markup).toContain('data-slot="camera-input-test-card"')
    expect(markup).toContain(">Start<")
  })

  test("active offers stop and shows the preview slot", () => {
    const markup = card({ mode: "live", status: "active", preview: <video data-testid="feed" /> })
    expect(markup).toContain("Active")
    expect(markup).toContain('data-testid="feed"')
    expect(markup).toContain(">Stop<")
    expect(markup).not.toContain(">Start<")
  })

  test("an idle live feed hides the preview slot", () => {
    const markup = card({ mode: "live", preview: <video data-testid="feed" /> })
    expect(markup).not.toContain('data-testid="feed"')
    expect(markup).toContain("Not sending a picture")
  })

  test("file mode needs a file before starting", () => {
    const empty = card({ mode: "file" })
    expect(empty).toContain("No file chosen")
    expect(empty).toContain("Choose file")
    expect(empty).toContain("Choose a file first")
    expect(empty).toMatch(/disabled=""[^>]*>.*Start/)
    const chosen = card({ mode: "file", fileName: "clip.mp4", fileKind: "video" })
    expect(chosen).toContain("clip.mp4")
    expect(chosen).toContain("Replace file")
    expect(chosen).not.toContain("Choose a file first")
  })

  test("no picture has no start or file actions", () => {
    const markup = card({ mode: "none" })
    expect(markup).not.toContain(">Start<")
    expect(markup).not.toContain("Choose file")
  })

  test("denied and error explain themselves in text", () => {
    expect(card({ mode: "live", status: "denied" })).toContain("Permission denied")
    expect(card({ mode: "live", status: "denied" })).toContain("blocked the camera")
    const error = card({ mode: "live", status: "error", errorReason: "Camera unplugged" })
    expect(error).toContain("Error")
    expect(error).toContain("Camera unplugged")
    expect(error).toMatch(/role="alert" data-slot="camera-input-problem"/)
  })

  test("an active feed can always be stopped, even with no picture chosen", () => {
    const markup = card({ mode: "none", status: "active", onStop: () => {} })
    expect(markup).toContain(">Stop<")
    expect(markup).not.toContain(">Start<")
  })

  test("a disabled reason disables the controls and is described", () => {
    const markup = card({ disabledReason: "Wake the device first" })
    expect(markup).toContain("Wake the device first")
    const reason = /<span id="([^"]+)"[^>]*>Wake the device first<\/span>/.exec(markup)?.[1]
    expect(reason).toBeDefined()
    expect(markup).toMatch(
      new RegExp(
        `role="radiogroup"[^>]*aria-describedby="${reason}"|aria-describedby="${reason}"[^>]*role="radiogroup"`,
      ),
    )
    expect(markup).toMatch(new RegExp(`aria-describedby="${reason}"[^>]*>(?:<[^>]+>)*Start<`))
    expect(markup).not.toMatch(new RegExp(`data-slot="camera-input-card"[^>]*aria-describedby="${reason}"`))
    expect(markup.match(/disabled=""/g)?.length).toBeGreaterThanOrEqual(3)
  })

  test("one camera hides the selector", () => {
    const markup = card({ cameras: [{ id: "back", label: "Back" }] })
    expect(markup).not.toContain('data-slot="segmented-control"')
  })

  test("hostile file names and reasons render as text", () => {
    const markup = card({ mode: "file", fileName: hostile, status: "error", errorReason: hostile })
    expect(markup).not.toContain("<img")
  })
})
