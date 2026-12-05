import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { InlineConfirm } from "./inline-confirm"
import { Sheet, SheetContent, SheetTrigger, sheetSides } from "./sheet"
import { Toast, ToastProvider, ToastViewport, toastSwipeDirection, toastTones } from "./toast"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>x</script>‮evil"

describe("toastSwipeDirection", () => {
  test.each([
    ["ltr", "right"],
    ["rtl", "left"],
    [undefined, "right"],
  ] as const)("%s swipes %s", (dir, expected) => {
    expect(toastSwipeDirection(dir)).toBe(expected)
  })
})

describe("Toast", () => {
  test("viewport is a labelled region list centred at the bottom", () => {
    const markup = html(
      <ToastProvider>
        <ToastViewport />
      </ToastProvider>,
    )
    expect(markup).toContain('role="region"')
    expect(markup).toContain('aria-label="Notifications (F8)"')
    expect(markup).toContain('data-slot="toast-viewport"')
    expect(markup).toContain("<ol")
    expect(markup).toContain("inset-x-0")
    expect(markup).toContain("items-center")
    expect(markup).toContain("bottom-0")
    expect(markup).not.toMatch(/\b(left|right)-0\b/)
    expect(markup).toContain("pointer-events-none")
  })

  test("closed toasts render nothing", () => {
    const markup = html(
      <ToastProvider>
        <Toast open={false} onOpenChange={noop} title="hidden-toast" />
        <ToastViewport />
      </ToastProvider>,
    )
    expect(markup).not.toContain("hidden-toast")
  })

  test("every tone but neutral carries an icon, so colour is not the only cue", () => {
    for (const [tone, { icon }] of Object.entries(toastTones)) {
      if (tone === "neutral") expect(icon).toBeNull()
      else expect(icon).not.toBeNull()
    }
  })
})

describe("InlineConfirm", () => {
  test("closed shows only the trigger", () => {
    const markup = html(
      <InlineConfirm label="Delete" question="Delete for good?" confirmLabel="Delete" onConfirm={noop} />,
    )
    expect(markup).toContain('data-slot="inline-confirm"')
    expect(markup).toContain('data-state="closed"')
    expect(markup).toContain('data-slot="inline-confirm-trigger"')
    expect(markup).not.toContain("Delete for good?")
    expect(markup).not.toContain('role="group"')
  })

  test("icon trigger has an accessible name", () => {
    const markup = html(
      <InlineConfirm label="Delete backup" icon="x" question="Sure?" confirmLabel="Delete" onConfirm={noop} />,
    )
    expect(markup).toContain('aria-label="Delete backup"')
    expect(markup).toContain('data-variant="quiet"')
  })

  test("open shows a labelled pair with the question described on confirm", () => {
    const markup = html(
      <InlineConfirm open label="Delete" question="Delete for good?" confirmLabel="Delete" onConfirm={noop} />,
    )
    expect(markup).toContain('data-state="open"')
    const id = markup.match(/role="group" aria-labelledby="([^"]+)"/)?.[1]
    expect(id).toBeTruthy()
    expect(markup).toContain(`id="${id}"`)
    expect(markup).toContain(`aria-describedby="${id}"`)
    expect(markup).toContain('data-slot="inline-confirm-confirm"')
    expect(markup).toContain('data-slot="inline-confirm-cancel"')
    expect(markup).toContain(">Cancel<")
    expect(markup).not.toContain('data-slot="inline-confirm-trigger"')
  })

  test("confirming keeps the pair, busy confirm and disabled cancel", () => {
    const markup = html(
      <InlineConfirm open={false} confirming label="Delete" question="Q" confirmLabel="Delete" onConfirm={noop} />,
    )
    expect(markup).toContain('data-state="open"')
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toMatch(
      /<button[^>]*disabled=""[^>]*data-slot="inline-confirm-cancel"|data-slot="inline-confirm-cancel"[^>]*disabled=""/,
    )
  })

  test("tone picks the trigger and confirm variants", () => {
    const danger = html(<InlineConfirm label="Delete" question="Q" confirmLabel="Delete" onConfirm={noop} />)
    expect(danger).toContain('data-variant="danger-ghost"')
    const primary = html(
      <InlineConfirm open tone="primary" label="Restore" question="Q" confirmLabel="Restore" onConfirm={noop} />,
    )
    expect(primary).toMatch(
      /data-slot="inline-confirm-confirm"[^>]*data-variant="primary"|data-variant="primary"[^>]*data-slot="inline-confirm-confirm"/,
    )
    expect(primary).not.toContain("text-danger")
  })

  test("disabled while open disables confirm too", () => {
    const markup = html(
      <InlineConfirm open disabled label="Delete" question="Q" confirmLabel="Delete" onConfirm={noop} />,
    )
    const confirm = markup.match(/<button[^>]*data-slot="inline-confirm-confirm"[^>]*>/)?.[0] ?? ""
    expect(confirm).toContain('disabled=""')
  })

  test("disabled trigger", () => {
    const markup = html(<InlineConfirm disabled label="Delete" question="Q" confirmLabel="Delete" onConfirm={noop} />)
    expect(markup).toMatch(/<button[^>]*disabled=""/)
  })
})

describe("Sheet", () => {
  test("closed sheet renders only its trigger", () => {
    const markup = html(
      <Sheet>
        <SheetTrigger>open</SheetTrigger>
        <SheetContent title="hidden-sheet" />
      </Sheet>,
    )
    expect(markup).toContain('aria-haspopup="dialog"')
    expect(markup).toContain('data-slot="sheet-trigger"')
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).not.toContain("hidden-sheet")
  })

  test("sides use logical placement and enter from their own edge", () => {
    expect(sheetSides.bottom).toContain("bottom-0")
    expect(sheetSides.bottom).toContain("--pop-y:100%")
    expect(sheetSides.end).toContain("end-2")
    expect(sheetSides.end).toContain("rtl:[--pop-x:")
    for (const side of Object.values(sheetSides)) expect(side).not.toMatch(/\b(left|right)-\d/)
  })
})

describe("Hostile text", () => {
  test("is escaped", () => {
    const markup = html(
      <InlineConfirm open label={hostile} question={hostile} confirmLabel={hostile} onConfirm={noop} />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain('dir="auto"')
  })
})
