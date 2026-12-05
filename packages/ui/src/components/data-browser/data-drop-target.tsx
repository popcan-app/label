import { Upload } from "lucide-react"
import { useState, type ComponentProps, type DragEvent, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { checkFiles, type Rejection } from "../data-display/files"

export const databaseAccept = ".db,.sqlite,.sqlite3,.db3"

export interface DataDropTargetProps extends Omit<ComponentProps<"div">, "title" | "onDrop"> {
  onFiles: (accepted: File[], rejected: Rejection<File>[]) => void
  accept?: string
  maxSize?: number
  maxFiles?: number
  disabled?: boolean
  title?: ReactNode
  description?: ReactNode
  children: ReactNode
}

function hasFiles(event: DragEvent<HTMLElement>) {
  return [...event.dataTransfer.types].includes("Files")
}

function DataDropTarget({
  onFiles,
  accept = databaseAccept,
  maxSize,
  maxFiles = 1,
  disabled = false,
  title = "Drop a database to add it",
  description,
  className,
  children,
  ...props
}: DataDropTargetProps) {
  const [over, setOver] = useState(false)

  const enter = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = disabled ? "none" : "copy"
    if (!disabled && !over) setOver(true)
  }

  return (
    <div
      data-slot="data-drop-target"
      data-state={over ? "over" : "idle"}
      data-disabled={disabled || undefined}
      onDragEnter={enter}
      onDragOver={enter}
      onDragLeave={(event) => {
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
        setOver(false)
      }}
      onDrop={(event) => {
        if (!hasFiles(event)) return
        event.preventDefault()
        setOver(false)
        if (disabled) return
        const { accepted, rejected } = checkFiles([...event.dataTransfer.files], { accept, maxSize, maxFiles })
        onFiles(accepted, rejected)
      }}
      className={cn("relative flex min-h-0 min-w-0 flex-col", className)}
      {...props}
    >
      {children}
      {over && (
        <div
          data-slot="data-drop-target-overlay"
          aria-hidden
          className="pointer-events-none absolute inset-1.5 z-30 grid place-content-center justify-items-center gap-1.5 rounded-xl border border-dashed border-primary bg-primary-soft/90 p-4 text-center backdrop-blur-sm [overflow-wrap:anywhere]"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground [&_svg]:size-5">
            <Upload />
          </span>
          <p className="min-w-0 text-sm font-medium">{title}</p>
          {description && <p className="min-w-0 text-xs text-muted-foreground">{description}</p>}
        </div>
      )}
    </div>
  )
}

export { DataDropTarget }
