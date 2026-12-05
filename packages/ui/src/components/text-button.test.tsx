import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { TextButton } from "./text-button"

describe("TextButton", () => {
  test("is a plain button with a focus ring and the tone colour from tokens", () => {
    const markup = renderToStaticMarkup(<TextButton tone="agent">Open Inbox</TextButton>)
    expect(markup).toMatch(/^<button data-slot="text-button" data-tone="agent" type="button"/)
    expect(markup).toContain("text-agent-link")
    expect(markup).toContain("focus-visible:outline-ring")
    expect(markup).not.toContain("cursor-")
  })

  test("truncates on request, passes props and escapes text", () => {
    const markup = renderToStaticMarkup(
      <TextButton truncate aria-current="true" className="ms-1" disabled>
        {"<img src=x onerror=alert(1)>"}
      </TextButton>,
    )
    expect(markup).toContain("truncate")
    expect(markup).toContain('aria-current="true"')
    expect(markup).toContain("ms-1")
    expect(markup).toContain('disabled=""')
    expect(markup).not.toContain("<img")
  })
})
