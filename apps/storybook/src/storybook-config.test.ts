import { describe, expect, test } from "bun:test"
import config from "../.storybook/main.ts"

describe("storybook config", () => {
  test("collects stories from every package", () => {
    expect(config.stories).toContain("../../../packages/*/src/**/*.stories.tsx")
  })

  test("loads the docs and a11y addons", () => {
    expect(config.addons).toEqual(expect.arrayContaining(["@storybook/addon-docs", "@storybook/addon-a11y"]))
  })

  test("sends no telemetry", () => {
    expect(config.core).toMatchObject({ disableTelemetry: true })
  })
})
