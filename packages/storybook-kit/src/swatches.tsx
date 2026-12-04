import { LookGrid } from "./looks"

const swatches = [
  ["Background", "bg-background", "text-foreground"],
  ["Surface", "bg-surface", "text-foreground"],
  ["Surface 2", "bg-surface-2", "text-foreground"],
  ["Sidebar", "bg-sidebar", "text-sidebar-foreground"],
  ["Primary", "bg-primary", "text-primary-foreground"],
  ["Primary soft", "bg-primary-soft", "text-foreground"],
  ["Brand", "bg-brand", "text-brand-foreground"],
  ["Agent", "bg-agent", "text-agent-foreground"],
  ["Agent soft", "bg-agent-soft", "text-agent"],
  ["OK", "bg-ok-soft", "text-ok"],
  ["Warn", "bg-warn-soft", "text-warn"],
  ["Danger", "bg-danger-soft", "text-danger"],
  ["Stage", "bg-stage", "text-stage-foreground"],
] as const

export function Swatches() {
  return (
    <LookGrid>
      <div className="grid grid-cols-2 gap-1.5">
        {swatches.map(([name, bg, fg]) => (
          <div
            key={name}
            className={`flex min-h-9 min-w-0 items-center rounded-md border px-2 text-xs font-medium ${bg} ${fg}`}
          >
            <span className="truncate">{name}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Muted text on the background</p>
    </LookGrid>
  )
}

export function Corners() {
  return (
    <div className="flex flex-wrap items-end gap-6">
      {[
        ["Control, squircle", "size-16 rounded-lg bg-primary"],
        ["Group, round", "corner-round size-16 rounded-xl border bg-surface"],
        ["App icon, strong", "squircle-strong size-16 rounded-2xl bg-agent"],
        ["Overlay", "size-16 rounded-2xl bg-surface shadow-float"],
        ["Pill", "h-6 w-16 rounded-full bg-surface-2"],
      ].map(([name, cls]) => (
        <figure key={name} className="m-0 grid justify-items-center gap-2">
          <div className={cls} />
          <figcaption className="text-xs text-muted-foreground">{name}</figcaption>
        </figure>
      ))}
    </div>
  )
}
