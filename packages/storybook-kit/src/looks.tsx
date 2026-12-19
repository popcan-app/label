import {
  applyAppearance,
  applyLook,
  contrastModes,
  densities,
  lookAttributes,
  looks,
  type ContrastMode,
  type Density,
  type LookId,
} from "@popcan/tokens/looks"
import type { ReactNode } from "react"
import { useEffect } from "react"

export const lookGlobalType = {
  description: "Theme",
  toolbar: {
    title: "Look",
    icon: "paintbrush" as const,
    items: looks.map((look) => ({ value: look.id, title: `${look.name} (${look.scheme})` })),
    dynamicTitle: true,
  },
}

export const densityGlobalType = {
  description: "Density",
  toolbar: {
    title: "Density",
    icon: "component" as const,
    items: densities.map((density) => ({ value: density, title: density })),
    dynamicTitle: true,
  },
}

export const contrastGlobalType = {
  description: "Contrast",
  toolbar: {
    title: "Contrast",
    icon: "contrast" as const,
    items: contrastModes.map((mode) => ({ value: mode, title: mode })),
    dynamicTitle: true,
  },
}

interface LookRootProps {
  look: LookId
  density: Density
  contrast: ContrastMode
  children: ReactNode
}

function LookRoot({ look, density, contrast, children }: LookRootProps) {
  useEffect(() => {
    applyLook(document.documentElement, look)
    applyAppearance(document.documentElement, { density, contrast })
  }, [look, density, contrast])
  return children
}

export function withLook(Story: () => ReactNode, context: { globals: Record<string, unknown> }) {
  const look = (context.globals.look as LookId | undefined) ?? "milk"
  const density = (context.globals.density as Density | undefined) ?? "comfortable"
  const contrast = (context.globals.contrast as ContrastMode | undefined) ?? "auto"
  return (
    <LookRoot look={look} density={density} contrast={contrast}>
      <Story />
    </LookRoot>
  )
}

export interface LookGridProps {
  children: ReactNode
  only?: LookId[]
}

export function LookGrid({ children, only }: LookGridProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-3">
      {looks
        .filter((look) => !only || only.includes(look.id))
        .map((look) => (
          <section
            key={look.id}
            {...lookAttributes(look.id)}
            aria-label={look.name}
            className="corner-round min-w-0 rounded-xl border bg-background p-3 text-foreground"
          >
            <p className="mb-2 text-xs font-medium text-muted-foreground">{look.name}</p>
            {children}
          </section>
        ))}
    </div>
  )
}
