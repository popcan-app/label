import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { OptionPrompt } from "./option-prompt"
import { ReplyComposer } from "./reply-composer"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = '<img src=x onerror="alert(1)"><script>alert(1)</script>‮evil\u0007'
const options = [
  { value: "a", label: "SPRING24", mono: true },
  { value: "b", label: "Skip this promo" },
]
function expectInert(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
  expect(markup).not.toContain("‮")
  expect(markup).not.toContain("\u0007")
  expect(markup).toContain("&lt;img")
}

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

describe("OptionPrompt", () => {
  test("renders options as radios in a labelled group", () => {
    const markup = html(<OptionPrompt label="Which code?" options={options} onSubmit={noop} />)
    expect(markup).toContain('role="radiogroup"')
    expect(markup).toContain('aria-label="Which code?"')
    expect(markup.match(/role="radio"/g)?.length).toBe(2)
    expect(markup).toMatch(/data-slot="option-prompt-submit"[^>]*disabled=""/)
  })

  test("a chosen option enables submit and is checked", () => {
    const markup = html(
      <OptionPrompt label="Q" options={options} onSubmit={noop} defaultChoice={{ kind: "option", value: "b" }} />,
    )
    expect(markup).toContain('aria-checked="true"')
    expect(markup).not.toMatch(/data-slot="option-prompt-submit"[^>]*disabled=""/)
  })

  test("custom answer shows an input and needs text", () => {
    const markup = html(
      <OptionPrompt label="Q" options={options} onSubmit={noop} allowCustom defaultChoice={{ kind: "custom" }} />,
    )
    expect(markup).toContain('data-slot="option-prompt-custom"')
    expect(markup).toContain('aria-label="Other answer"')
    expect(markup).toMatch(/data-slot="option-prompt-submit"[^>]*disabled=""/)
  })

  test("caps the number of options", () => {
    const many = Array.from({ length: 50 }, (_, i) => ({ value: `v${i}`, label: `L${i}` }))
    const markup = html(<OptionPrompt label="Q" options={many} maxOptions={5} onSubmit={noop} />)
    expect(markup.match(/role="radio"/g)?.length).toBe(5)
    expect(markup).toContain('data-slot="option-prompt-hidden"')
    expect(markup).toContain("45 more options are not shown")
    expect(html(<OptionPrompt label="Q" options={options} onSubmit={noop} />)).not.toContain("option-prompt-hidden")
  })

  test("duplicate option values render once", () => {
    const twice = [
      { value: "a", label: "First" },
      { value: "a", label: "Second" },
      { value: "b", label: "Third" },
    ]
    const markup = html(<OptionPrompt label="Q" options={twice} onSubmit={noop} />)
    expect(markup.match(/role="radio"/g)?.length).toBe(2)
    expect(markup).toContain("First")
    expect(markup).not.toContain("Second")
  })

  test("disabled says why on the submit button", () => {
    const markup = html(<OptionPrompt label="Q" options={options} onSubmit={noop} disabled disabledReason="Expired" />)
    expect(markup).toMatch(/data-slot="option-prompt-submit"[^>]*aria-describedby="[^"]*-reason"/)
    expect(markup).toContain('data-slot="option-prompt-reason"')
  })

  test("instant options answer on click as buttons", () => {
    const markup = html(<OptionPrompt label="Q" variant="instant" options={options} onSubmit={noop} />)
    expect(markup).toContain('data-variant="instant"')
    expect(markup).toMatch(/role="group" data-slot="option-prompt-options" aria-label="Q"/)
    expect(markup).toContain('type="button" data-slot="option-prompt-option"')
    expect(markup).not.toContain("option-prompt-submit")
    expect(markup).not.toContain('role="radio"')
  })

  test("instant options disable with a reason", () => {
    const markup = html(
      <OptionPrompt label="Q" variant="instant" options={options} onSubmit={noop} disabled disabledReason="Expired" />,
    )
    expect(markup).toMatch(/data-slot="option-prompt-option" disabled=""/)
    expect(markup).toContain('data-slot="option-prompt-reason"')
  })

  test("model text in options stays text", () => {
    expectInert(html(<OptionPrompt label="Q" options={[{ value: "x", label: hostile }]} onSubmit={noop} />))
  })
})
