import { applyLook, lookAttributes, looks, type LookId } from "@popcan/tokens/looks"
import type { ReactNode } from "react"
import { useEffect } from "react"

export const lookGlobalType = {
  description: "Theme",
  toolbar: {
    title: "Look",
    icon: "paintbrush",
    items: looks.map((look) => ({ value: look.id, title: `${look.name} (${look.scheme})` })),
    dynamicTitle: true,
  },
}

function LookRoot({ look, children }: { look: LookId; children: ReactNode }) {
  useEffect(() => {
    applyLook(document.documentElement, look)
  }, [look])
  return children
}

export function withLook(Story: () => ReactNode, context: { globals: Record<string, unknown> }) {
  const look = (context.globals.look as LookId | undefined) ?? "milk"
  return (
    <LookRoot look={look}>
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
