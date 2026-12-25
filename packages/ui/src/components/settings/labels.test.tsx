import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  AccessMatrix,
  accessMatrixLabels,
  AiProviderForm,
  aiProviderFormLabels,
  CapabilityPicker,
  capabilityPickerLabels,
  DeviceScopePicker,
  deviceScopePickerLabels,
  LevelSelect,
  levelSelectLabels,
  McpEndpoint,
  mcpEndpointLabels,
  NewToken,
  newTokenLabels,
  PasskeyList,
  passkeyListLabels,
  PasswordForm,
  passwordFormLabels,
  PushSettings,
  pushSettingsLabels,
  RiskyPill,
  riskyPillLabels,
  ServerFacts,
  serverFactsLabels,
  SettingsLayout,
  settingsLayoutLabels,
  TokenList,
  tokenListLabels,
  UsageMeter,
  usageMeterLabels,
  settingsMapLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const now = Date.UTC(2026, 11, 4, 12, 0)

const consts: Record<string, unknown> = {
  settingsMapLabels,
  accessMatrixLabels,
  aiProviderFormLabels,
  capabilityPickerLabels,
  deviceScopePickerLabels,
  levelSelectLabels,
  mcpEndpointLabels,
  newTokenLabels,
  passkeyListLabels,
  passwordFormLabels,
  pushSettingsLabels,
  riskyPillLabels,
  serverFactsLabels,
  settingsLayoutLabels,
  tokenListLabels,
  usageMeterLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

const capabilities = [
  { id: "screen", label: "See the screen", group: "Devices" },
  { id: "tap", label: "Tap", group: "Devices", risky: true },
]

describe("settings labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<AiProviderForm providers={[{ value: "a", label: "A" }]} onSubmit={noop} />)).toContain(
      aiProviderFormLabels.provider,
    )
    expect(html(<CapabilityPicker label="Can" capabilities={[]} />)).toContain(capabilityPickerLabels.emptyText)
    expect(html(<CapabilityPicker label="Can" capabilities={capabilities} defaultValue={["tap"]} />)).toContain(
      capabilityPickerLabels.riskySummary(1, "Tap"),
    )
    expect(html(<DeviceScopePicker label="Devices" devices={[]} />)).toContain(deviceScopePickerLabels.all)
    expect(html(<AccessMatrix label="Access" capabilities={[]} rows={[]} onLevelChange={noop} />)).toContain(
      accessMatrixLabels.empty,
    )
    expect(html(<LevelSelect label="Camera" value={undefined} options={[]} onValueChange={noop} />)).toContain(
      levelSelectLabels.valueText("Camera", levelSelectLabels.placeholder),
    )
    expect(html(<McpEndpoint url="https://popcan.example/mcp" />)).toContain(mcpEndpointLabels.urlLabel)
    expect(
      html(
        <NewToken
          capabilities={capabilities}
          devices={[]}
          expiryOptions={[{ value: "30d", label: "30 days" }]}
          onSubmit={noop}
        />,
      ),
    ).toContain(newTokenLabels.submit)
    const passkeys = html(<PasskeyList passkeys={[]} now={now} />)
    expect(passkeys).toContain(passkeyListLabels.emptyTitle)
    expect(passkeys).toContain(passkeyListLabels.label)
    expect(html(<PasswordForm onSubmit={noop} />)).toContain(passwordFormLabels.submit)
    expect(html(<PushSettings groups={[]} onCheckedChange={noop} permission="default" />)).toContain(
      pushSettingsLabels.askTitle,
    )
    expect(html(<RiskyPill />)).toContain(riskyPillLabels.label)
    expect(html(<ServerFacts facts={[]} />)).toContain(serverFactsLabels.label)
    expect(
      html(<SettingsLayout sections={[{ id: "x", label: "General" }]} value="x" onValueChange={noop} />),
    ).toContain(settingsLayoutLabels.navLabel)
    const tokens = html(
      <TokenList
        tokens={[{ id: "t", name: "Script", capabilities: ["screen"] }]}
        capabilities={capabilities}
        now={now}
      />,
    )
    expect(tokens).toContain(tokenListLabels.neverUsed)
    expect(tokens).toContain(tokenListLabels.label)
    expect(html(<UsageMeter label="Today" spent={1} />)).toContain(usageMeterLabels.noBudget("$1.00"))
  })
})
