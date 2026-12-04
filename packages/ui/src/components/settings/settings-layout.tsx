import { useId, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { SourceList, SourceListGroup, SourceListItem } from "../source-list"

export interface SettingsSectionItem {
  id: string
  label: string
  icon?: ReactNode
  description?: string
  badge?: ReactNode
  group?: string
  disabled?: boolean
}

interface SectionGroup {
  label: string
  items: SettingsSectionItem[]
}

export function groupSections(sections: readonly SettingsSectionItem[]): SectionGroup[] {
  const groups = new Map<string, SectionGroup>()
  for (const section of sections) {
    const key = section.group ?? ""
    const group = groups.get(key) ?? { label: key, items: [] }
    group.items.push(section)
    groups.set(key, group)
  }
  return [...groups.values()]
}

export interface SettingsLayoutProps extends Omit<ComponentProps<"div">, "title"> {
  sections: readonly SettingsSectionItem[]
  value: string
  onValueChange: (id: string) => void
  navLabel?: string
  title?: ReactNode
  description?: ReactNode
  search?: ReactNode
  footer?: ReactNode
  emptyNav?: ReactNode
}

function SettingsLayout({
  sections,
  value,
  onValueChange,
  navLabel = "Settings sections",
  title,
  description,
  search,
  footer,
  emptyNav,
  className,
  children,
  ...props
}: SettingsLayoutProps) {
  const headingId = useId()
  const current = sections.find((section) => section.id === value)
  const heading = title ?? current?.label
  return (
    <div
      data-slot="settings-layout"
      className={cn(
        "grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[minmax(12rem,15rem)_minmax(0,1fr)] md:grid-rows-1",
        className,
      )}
      {...props}
    >
      <div
        data-slot="settings-layout-nav"
        className="grid min-h-0 min-w-0 content-start gap-2 overflow-y-auto bg-sidebar p-2 [scrollbar-width:thin]"
      >
        {search}
        {sections.length === 0 ? (
          <div data-slot="settings-layout-empty" className="min-w-0 px-2 py-3 text-sm text-muted-foreground">
            {emptyNav}
          </div>
        ) : (
          <SourceList label={navLabel}>
            {groupSections(sections).map((group) => (
              <SourceListGroup key={group.label} label={group.label || undefined}>
                {group.items.map((section) => (
                  <SourceListItem
                    key={section.id}
                    icon={section.icon}
                    label={section.label}
                    description={section.description}
                    badge={section.badge}
                    disabled={section.disabled}
                    selected={section.id === value}
                    onClick={() => onValueChange(section.id)}
                  />
                ))}
              </SourceListGroup>
            ))}
          </SourceList>
        )}
        {footer}
      </div>
      <section
        data-slot="settings-layout-content"
        aria-labelledby={heading ? headingId : undefined}
        className="min-h-0 min-w-0 overflow-y-auto [scrollbar-width:thin]"
      >
        <div className="mx-auto grid max-w-2xl min-w-0 gap-5 px-4 py-5 md:px-6">
          {(heading || description) && (
            <header className="grid min-w-0 gap-1">
              {heading && (
                <h2 id={headingId} className="min-w-0 text-base font-semibold [overflow-wrap:anywhere]" dir="auto">
                  {heading}
                </h2>
              )}
              {description && (
                <p className="min-w-0 text-sm text-muted-foreground [overflow-wrap:anywhere]">{description}</p>
              )}
            </header>
          )}
          {children}
        </div>
      </section>
    </div>
  )
}

export interface SettingsGroupProps extends Omit<ComponentProps<"section">, "title"> {
  title?: ReactNode
  action?: ReactNode
  tone?: "default" | "danger"
}

function SettingsGroup({ title, action, tone = "default", className, children, ...props }: SettingsGroupProps) {
  const titleId = useId()
  return (
    <section
      data-slot="settings-group"
      data-tone={tone}
      aria-labelledby={title ? titleId : undefined}
      className={cn("grid min-w-0 gap-1.5", className)}
      {...props}
    >
      {(title || action) && (
        <div className="flex min-h-6 min-w-0 flex-wrap items-center gap-2 ps-1">
          {title && (
            <h3
              id={titleId}
              className={cn(
                "min-w-0 flex-1 truncate text-xs font-semibold",
                tone === "danger" ? "text-danger" : "text-muted-foreground",
              )}
            >
              {title}
            </h3>
          )}
          {action}
        </div>
      )}
      <div
        data-slot="settings-group-box"
        className={cn(
          "grid min-w-0 divide-y divide-border rounded-xl bg-surface shadow-card inset-ring inset-ring-border/70",
          tone === "danger" && "inset-ring-danger/40",
        )}
      >
        {children}
      </div>
    </section>
  )
}

export interface SettingsRowProps extends Omit<ComponentProps<"div">, "title"> {
  label: ReactNode
  description?: ReactNode
  icon?: ReactNode
}

function SettingsRow({ label, description, icon, className, children, ...props }: SettingsRowProps) {
  return (
    <div
      data-slot="settings-row"
      className={cn("flex min-h-11 min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2", className)}
      {...props}
    >
      {icon && (
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4"
        >
          {icon}
        </span>
      )}
      <div className="grid min-w-0 flex-1 basis-40 gap-0.5">
        <div className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]" dir="auto">
          {label}
        </div>
        {description && (
          <div className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">{description}</div>
        )}
      </div>
      {children && <div className="flex max-w-full min-w-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

export { SettingsGroup, SettingsLayout, SettingsRow }
