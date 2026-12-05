import { describe, expect, test } from "bun:test"
import { defaultLook } from "@popcan/tokens/looks"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../index"
import { escapeHtml, expectLabelConsts } from "../lib/label-consts.test-helper"
import { AppWindow } from "./app-window"
import { AppearancePanel } from "./appearance-panel"
import { AsyncView } from "./async-view"
import { InlineConfirm } from "./inline-confirm"
import { LoadError } from "./load-error"
import { PermissionsDelta } from "./permissions-delta"
import { PhoneLayout } from "./phone-layout"
import { StatusBar } from "./status-bar"
import { StepTrack } from "./step-track"
import { DeviceChip } from "./device-chip"
import { CleanupNotice, StorageCleanup } from "./storage-cleanup"
import { SearchTrigger } from "./toolbar"

const noop = () => {}
const nav = <nav />
const list = <ul />
const detail = <p />
const firstLook = defaultLook.light

const consts = {
  alertDialogContentLabels: kit.alertDialogContentLabels,
  appWindowLabels: kit.appWindowLabels,
  appearancePanelLabels: kit.appearancePanelLabels,
  asyncViewLabels: kit.asyncViewLabels,
  cleanupNoticeLabels: kit.cleanupNoticeLabels,
  commandPaletteLabels: kit.commandPaletteLabels,
  deviceChipLabels: kit.deviceChipLabels,
  dialogContentLabels: kit.dialogContentLabels,
  inlineConfirmLabels: kit.inlineConfirmLabels,
  loadErrorLabels: kit.loadErrorLabels,
  permissionsDeltaLabels: kit.permissionsDeltaLabels,
  phoneLayoutLabels: kit.phoneLayoutLabels,
  searchTriggerLabels: kit.searchTriggerLabels,
  sheetContentLabels: kit.sheetContentLabels,
  statusBarLabels: kit.statusBarLabels,
  stepTrackLabels: kit.stepTrackLabels,
  storageCleanupLabels: kit.storageCleanupLabels,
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
      "AppWindow",
      <AppWindow key="w" sidebar={nav} sidebarSize={{ width: 240, onWidthChange: noop }}>
        main
      </AppWindow>,
      [kit.appWindowLabels.sidebarLabel, kit.appWindowLabels.resizeLabel(kit.appWindowLabels.sidebarLabel)],
    ],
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
    ["StorageCleanup", <StorageCleanup key="s" items={[]} onCleanUp={noop} />, [kit.storageCleanupLabels.nothing]],
    ["StatusBar", <StatusBar key="b" />, [kit.statusBarLabels.label]],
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
    ["SearchTrigger", <SearchTrigger key="t" />, [kit.searchTriggerLabels.label]],
    ["CleanupNotice", <CleanupNotice key="c" message="Low space" />, [kit.cleanupNoticeLabels.actionLabel]],
    ["DeviceChip", <DeviceChip key="d" name="Phone" installed={false} />, [kit.deviceChipLabels.installLabel("Phone")]],
  ] as const)("%s renders its default labels", (_, element, texts) => {
    const html = renderToStaticMarkup(element)
    for (const text of texts) expect(html).toContain(escapeHtml(text))
  })
})
