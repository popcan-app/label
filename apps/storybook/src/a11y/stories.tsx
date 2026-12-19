import { mount, settle } from "@popcan/storybook-kit/dom"
import type { LookId } from "@popcan/tokens/looks"
import { applyLook } from "@popcan/tokens/looks"
import type { AxeResults, RunOptions } from "axe-core"
import { expect, test } from "bun:test"
import { join } from "node:path"
import type { ComponentType } from "react"

const { composeStories, setProjectAnnotations } = await import("@storybook/react-vite")
const { default: axe } = await import("axe-core")
const previewPath = "../../.storybook/preview.tsx"
const { default: preview } = (await import(previewPath)) as { default: Parameters<typeof setProjectAnnotations>[0] }

const root = join(import.meta.dir, "../../../..")
const patterns = ["packages/*/src/**/*.stories.tsx", "apps/storybook/src/**/*.stories.tsx"]

export const needsCanvas = new Set([
  "packages/can/src/can.stories.tsx",
  "apps/storybook/src/brand/can/can.stories.tsx",
  "apps/storybook/src/brand/can/achievement-can.stories.tsx",
])

const rendersOnlyInBrowser = /canvas|webgl|getContext/i

const offEverywhere = ["color-contrast", "region", "heading-order"]

const galleryRules = ["landmark-unique", "landmark-no-duplicate-banner", "landmark-no-duplicate-contentinfo"]

interface A11yParameters {
  test?: "error" | "todo" | "off"
  disable?: boolean
  config?: { rules?: { id: string; enabled?: boolean }[] }
  options?: RunOptions
}

interface ComposedStory {
  (props: object): unknown
  parameters?: { a11y?: A11yParameters }
}

export function storyFiles(): string[] {
  return patterns.flatMap((pattern) => Array.from(new Bun.Glob(pattern).scanSync({ cwd: root }))).toSorted()
}

export const pageStories = "apps/storybook/src/pages/"

export function axeRules(parameters: A11yParameters, gallery: boolean, page = false): RunOptions["rules"] {
  const rules: Record<string, { enabled: boolean }> = {}
  for (const id of offEverywhere) rules[id] = { enabled: false }
  if (page) rules["heading-order"] = { enabled: true }
  if (gallery) for (const id of galleryRules) rules[id] = { enabled: false }
  for (const rule of parameters.config?.rules ?? []) rules[rule.id] = { enabled: rule.enabled ?? true }
  return rules
}

export function describeViolations(results: AxeResults): string[] {
  return results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.nodes
        .slice(0, 3)
        .map((node) => node.target.join(" "))
        .join(", ")}`,
  )
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : JSON.stringify(error)
}

export function checkStories(look: LookId, shard: number, shards: number): void {
  console.error = () => {}
  console.warn = () => {}
  setProjectAnnotations(preview)
  axe.configure({ reporter: "v2" })
  const files = storyFiles().filter((file, index) => index % shards === shard && !needsCanvas.has(file))

  test(`shard ${shard + 1} of ${shards} has stories`, () => {
    expect(files.length).toBeGreaterThan(10)
  })

  test.each(files)(`%s has no axe violations in ${look}`, async (file) => {
    const failures: string[] = []
    const stories = composeStories(await import(join(root, file)))
    for (const [name, composed] of Object.entries(stories)) {
      const Story = composed as ComposedStory & ComponentType
      const parameters = Story.parameters?.a11y ?? {}
      if (parameters.disable || parameters.test === "off" || parameters.test === "todo") continue
      applyLook(document.documentElement, look)
      const mounted = await mount(<Story />)
      await settle()
      const crashed = mounted.errors.find((error) => !rendersOnlyInBrowser.test(message(error)))
      if (crashed) failures.push(`${name} failed to render: ${message(crashed)}`)
      const gallery = mounted.container.querySelectorAll("[data-look]").length > 1
      try {
        const results = await axe.run(
          { include: [document.body], exclude: [['[data-aria-hidden="true"]']] },
          {
            ...parameters.options,
            rules: axeRules(parameters, gallery, file.startsWith(pageStories)),
            resultTypes: ["violations"],
          },
        )
        for (const line of describeViolations(results)) failures.push(`${name} ${line}`)
      } catch (error) {
        if (!rendersOnlyInBrowser.test(message(error))) failures.push(`${name} failed: ${message(error)}`)
      }
      await mounted.unmount()
      document.body.replaceChildren()
    }
    expect(failures).toEqual([])
  })
}
