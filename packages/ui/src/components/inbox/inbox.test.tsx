import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ReplyComposer } from "./reply-composer"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = '<img src=x onerror="alert(1)"><script>alert(1)</script>‮evil\u0007'

describe("ReplyComposer", () => {
  test("labels the input and disables send while empty", () => {
    const markup = html(<ReplyComposer label="Reply" onSend={noop} note="Sent from the phone" />)
    expect(markup).toContain('data-slot="reply-composer"')
    expect(markup).toContain('aria-label="Reply"')
    expect(markup).toMatch(/data-slot="reply-composer-send"[^>]*type="submit" disabled=""/)
    expect(markup).toMatch(/aria-describedby="[^"]*-note"/)
  })

  test("enables send with text, shows loading and errors", () => {
    expect(html(<ReplyComposer label="Reply" onSend={noop} defaultValue="hi" />)).not.toMatch(
      /data-slot="reply-composer-send"[^>]*disabled=""/,
    )
    const busy = html(<ReplyComposer label="Reply" onSend={noop} defaultValue="hi" sending />)
    expect(busy).toContain('aria-busy="true"')
    const failed = html(<ReplyComposer label="Reply" onSend={noop} error="Nope" />)
    expect(failed).toContain('aria-invalid="true"')
    expect(failed).toContain('data-slot="reply-composer-error"')
  })

  test("disabled says why", () => {
    const markup = html(<ReplyComposer label="Reply" onSend={noop} disabled disabledReason="Device asleep" />)
    expect(markup).toContain('data-slot="reply-composer-reason"')
    expect(markup).toContain("Device asleep")
    expect(markup).toMatch(/aria-describedby="[^"]*-reason"/)
  })

  test("inline variant: from line, textarea, agent button and small send", () => {
    const markup = html(
      <ReplyComposer
        label="Message"
        onSend={noop}
        variant="inline"
        from="From +1 555 0101"
        onAssist={noop}
        defaultValue="hi"
      />,
    )
    expect(markup).toContain('data-variant="inline"')
    expect(markup).toContain('data-slot="reply-composer-from"')
    expect(markup).toContain("From +1 555 0101")
    expect(markup).toMatch(/<textarea[^>]*data-slot="reply-composer-input"[^>]*rows="1"/)
    expect(markup).toMatch(/aria-describedby="[^"]*-from"/)
    expect(markup).toMatch(/data-slot="reply-composer-assist"[^>]*aria-label="Draft with the agent"/)
    expect(markup).toMatch(/data-slot="reply-composer-send"[^>]*class="[^"]*min-h-6/)
    expect(markup).not.toMatch(/data-slot="reply-composer-send"[^>]*disabled=""/)
  })

  test("inline variant without assist or from renders neither", () => {
    const markup = html(
      <ReplyComposer label="Message" onSend={noop} variant="inline" disabled disabledReason="No SMS" />,
    )
    expect(markup).not.toContain("reply-composer-assist")
    expect(markup).not.toContain("reply-composer-from")
    expect(markup).toMatch(/<textarea[^>]*disabled=""/)
    expect(markup).toContain("No SMS")
  })

  test("inline variant keeps hostile text inert", () => {
    const markup = html(
      <ReplyComposer label="Message" onSend={noop} variant="inline" from={hostile} defaultValue={hostile} />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
