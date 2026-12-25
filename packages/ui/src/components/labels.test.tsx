import { describe, expect, test } from "bun:test"
import { defaultLook } from "@popcan/tokens/looks"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../index"
import { escapeHtml, expectLabelConsts } from "../lib/label-consts.test-helper"
import { AppearancePanel } from "./appearance-panel"
import { AsyncView } from "./async-view"
import { InlineConfirm } from "./inline-confirm"
import { LoadError } from "./load-error"
import { PermissionsDelta } from "./permissions-delta"
import { PhoneLayout } from "./phone-layout"
import { StepTrack } from "./step-track"

const noop = () => {}
const list = <ul />
const detail = <p />
const firstLook = defaultLook.light

const consts = {
  alertDialogContentLabels: kit.alertDialogContentLabels,
  appearancePanelLabels: kit.appearancePanelLabels,
  asyncViewLabels: kit.asyncViewLabels,
  commandPaletteLabels: kit.commandPaletteLabels,
  dialogContentLabels: kit.dialogContentLabels,
  inlineConfirmLabels: kit.inlineConfirmLabels,
  loadErrorLabels: kit.loadErrorLabels,
  permissionsDeltaLabels: kit.permissionsDeltaLabels,
  phoneLayoutLabels: kit.phoneLayoutLabels,
  sheetContentLabels: kit.sheetContentLabels,
  stepTrackLabels: kit.stepTrackLabels,
  toastLabels: kit.toastLabels,
  toastProviderLabels: kit.toastProviderLabels,
}

describe("top-level label consts", () => {
  test("are exported from the kit and hold strings or functions", () => {
    for (const [name, value] of Object.entries(consts)) expect(value, name).toBeDefined()
    expectLabelConsts(consts)
  })

  test.each([
    [
      "AppearancePanel",
      <AppearancePanel key="a" look={firstLook} onLookChange={noop} onGlassChange={noop} />,
      [kit.appearancePanelLabels.glassLabel],
    ],
    ["AsyncView", <AsyncView key="v" status="loading" />, [kit.asyncViewLabels.loadingLabel]],
    [
      "InlineConfirm",
      <InlineConfirm key="i" label="Remove" question="Remove it?" confirmLabel="Remove" onConfirm={noop} defaultOpen />,
      [kit.inlineConfirmLabels.cancelLabel],
    ],
    ["LoadError", <LoadError key="l" onRetry={noop} />, [kit.loadErrorLabels.title, kit.loadErrorLabels.retryLabel]],
    ["PermissionsDelta", <PermissionsDelta key="p" />, [kit.permissionsDeltaLabels.empty]],
    [
      "PhoneLayout",
      <PhoneLayout key="m" mode="narrow" view="detail" list={list} detail={detail} onBack={noop} />,
      [kit.phoneLayoutLabels.backLabel],
    ],
    [
      "StepTrack",
      <StepTrack
        key="s"
        steps={[
          { id: "a", label: "A" },
          { id: "b", label: "B" },
        ]}
        current={1}
      />,
      [kit.stepTrackLabels.label, kit.stepTrackLabels.doneLabel],
    ],
  ] as const)("%s renders its default labels", (_, element, texts) => {
    const html = renderToStaticMarkup(element)
    for (const text of texts) expect(html).toContain(escapeHtml(text))
  })
})
