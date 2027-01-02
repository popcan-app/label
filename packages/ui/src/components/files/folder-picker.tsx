import { ChevronRight, Folder } from "lucide-react"
import { useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { cn } from "../../lib/utils"

export interface PickerFolder {
  id: string
  label: string
  /** Beside the name: how much is free, or why it cannot be chosen */
  hint?: string
  icon?: ReactNode
  /** It only holds others, or cannot be chosen now */
  disabled?: boolean
  /** It has nothing to open */
  closed?: boolean
  folders?: readonly PickerFolder[]
  /** A line that is no folder: it says something, or does something when it is pressed */
  plain?: boolean
  onPress?: () => void
}

export interface FolderPickerProps extends Omit<ComponentProps<"ul">, "onSelect" | "children" | "role"> {
  label: string
  folders: readonly PickerFolder[]
  selected: string | null
  onSelect: (id: string) => void
  expanded: readonly string[]
  /** Opened folders; the app brings what is in a new one */
  onExpandedChange: (expanded: string[]) => void
  disabled?: boolean
}

interface Line {
  folder: PickerFolder
  level: number
  parent?: string
}

export function pickerLines(
  folders: readonly PickerFolder[],
  expanded: ReadonlySet<string>,
  level = 1,
  parent?: string,
): Line[] {
  return folders.flatMap((folder) => [
    { folder, level, parent },
    ...(expanded.has(folder.id) && !folder.closed
      ? pickerLines(folder.folders ?? [], expanded, level + 1, folder.id)
      : []),
  ])
}

/** Every folder of every place, as deep as they go, to choose one of them. */
function FolderPicker({
  label,
  folders,
  selected,
  onSelect,
  expanded,
  onExpandedChange,
  disabled = false,
  className,
  ...props
}: FolderPickerProps) {
  const base = useId()
  const root = useRef<HTMLUListElement>(null)
  const open = new Set(expanded)
  const lines = pickerLines(folders, open)
  const [at, setAt] = useState<string | null>(selected)
  const current = [at, selected, lines[0]?.folder.id].find((id) => lines.some((l) => l.folder.id === id))

  const toggle = (id: string, next = !open.has(id)) => {
    if (next !== open.has(id)) onExpandedChange(next ? [...expanded, id] : expanded.filter((other) => other !== id))
  }
  const focus = (line: Line | undefined) => {
    if (!line) return
    setAt(line.folder.id)
    const items = root.current?.querySelectorAll<HTMLElement>('[data-slot="folder-picker-line"]')
    items?.[lines.indexOf(line)]?.focus()
  }
  const press = ({ folder }: Line) => {
    setAt(folder.id)
    if (disabled) return
    if (folder.onPress) folder.onPress()
    else if (!folder.disabled && !folder.plain) onSelect(folder.id)
    else if (!folder.closed) toggle(folder.id)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const index = lines.findIndex((l) => l.folder.id === current)
    const line = lines[index]
    if (!line || !(event.target as HTMLElement).matches('[data-slot="folder-picker-line"]')) return
    const isOpen = open.has(line.folder.id) && !line.folder.closed
    const keys: Record<string, () => void> = {
      ArrowDown: () => focus(lines[index + 1]),
      ArrowUp: () => focus(lines[index - 1]),
      Home: () => focus(lines[0]),
      End: () => focus(lines.at(-1)),
      ArrowRight: () => {
        if (line.folder.closed) return
        if (isOpen) focus(lines[index + 1]?.parent === line.folder.id ? lines[index + 1] : undefined)
        else toggle(line.folder.id, true)
      },
      ArrowLeft: () => {
        if (isOpen) toggle(line.folder.id, false)
        else focus(lines.find((l) => l.folder.id === line.parent))
      },
      Enter: () => press(line),
      " ": () => press(line),
    }
    const run = keys[event.key]
    if (!run) return
    event.preventDefault()
    run()
  }

  const draw = (list: readonly PickerFolder[], level: number, prefix: string): ReactNode =>
    list.map((folder, index) => {
      const isOpen = open.has(folder.id) && !folder.closed
      const groupId = `${prefix}-${index}`
      const line = { folder, level }
      return (
        <li key={folder.id} role="none" className="min-w-0">
          <div
            role="treeitem"
            data-slot="folder-picker-line"
            aria-level={level}
            aria-posinset={index + 1}
            aria-setsize={list.length}
            aria-expanded={folder.closed ? undefined : isOpen}
            aria-owns={isOpen ? groupId : undefined}
            aria-selected={folder.id === selected}
            aria-disabled={folder.disabled || disabled || (folder.plain && !folder.onPress) || undefined}
            tabIndex={folder.id === current ? 0 : -1}
            onClick={() => press(line)}
            onFocus={() => setAt(folder.id)}
            style={{ paddingInlineStart: `${(level - 1) * 1.25}rem` }}
            className={cn(
              "flex min-h-9 min-w-0 items-center gap-2 rounded-lg pe-2.5 text-sm outline-hidden select-none hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring max-md:min-h-11",
              folder.id === selected && "bg-selected font-medium",
              (folder.disabled || (folder.plain && !folder.onPress)) && "text-muted-foreground",
            )}
          >
            <span
              aria-hidden
              data-slot="folder-picker-toggle"
              onClick={(event) => {
                if (folder.closed) return
                event.stopPropagation()
                toggle(folder.id)
              }}
              className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground max-md:size-11"
            >
              {!folder.closed && (
                <ChevronRight className={cn("size-3.5 rtl:-scale-x-100", isOpen && "rotate-90 rtl:-rotate-90")} />
              )}
            </span>
            {!folder.plain && (
              <span aria-hidden className="text-muted-foreground [&_svg]:size-4">
                {folder.icon ?? <Folder />}
              </span>
            )}
            <span dir="auto" className="min-w-0 flex-1 py-1.5 [overflow-wrap:anywhere]">
              {folder.label}
            </span>
            {folder.hint && (
              <span dir="auto" className="max-w-1/2 min-w-0 text-end text-xs font-normal text-muted-foreground">
                {folder.hint}
              </span>
            )}
          </div>
          {isOpen && (
            <ul id={groupId} role="group" className="min-w-0">
              {draw(folder.folders ?? [], level + 1, groupId)}
            </ul>
          )}
        </li>
      )
    })

  return (
    <ul
      {...props}
      ref={root}
      role="tree"
      data-slot="folder-picker"
      aria-label={label}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      className={cn("min-w-0", className)}
    >
      {draw(folders, 1, base)}
    </ul>
  )
}

export { FolderPicker }
