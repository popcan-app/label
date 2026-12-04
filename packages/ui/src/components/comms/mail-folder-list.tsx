import { Archive, FileText, Folder, Inbox, Send, ShieldBan, Trash, TriangleExclamationPoint } from "lucide-react"
import type { ReactNode } from "react"
import { CountBadge } from "../count-badge"
import { SourceList, SourceListGroup, SourceListItem, type SourceListProps } from "../source-list"

export type MailFolderKind = "inbox" | "sent" | "drafts" | "archive" | "trash" | "spam" | "folder"

const kindIcons: Record<MailFolderKind, ReactNode> = {
  inbox: <Inbox />,
  sent: <Send />,
  drafts: <FileText />,
  archive: <Archive />,
  trash: <Trash />,
  spam: <ShieldBan />,
  folder: <Folder />,
}

const warningIcon = <TriangleExclamationPoint />

export interface MailFolder {
  id: string
  name: string
  kind?: MailFolderKind
  icon?: ReactNode
  description?: string
  unread?: number
  unreadLabel?: string
  error?: string
  disabled?: boolean
}

export interface MailFolderGroup {
  id: string
  label?: string
  folders: readonly MailFolder[]
}

export interface MailFolderListProps extends Omit<SourceListProps, "children" | "onSelect"> {
  groups: readonly MailFolderGroup[]
  selectedId?: string
  onSelect?: (id: string) => void
  maxFolders?: number
}

function FolderBadge({ folder }: { folder: MailFolder }) {
  if (folder.error) {
    return (
      <span
        role="img"
        aria-label={folder.error}
        title={folder.error}
        className="grid size-5 place-items-center rounded-xs bg-danger-soft text-danger [&_svg]:size-3.5"
      >
        {warningIcon}
      </span>
    )
  }
  const count = folder.unread ?? 0
  if (count <= 0) return null
  return <CountBadge count={count} label={folder.unreadLabel ?? `${count} unread`} tone="neutral" />
}

export function capFolders(groups: readonly MailFolderGroup[], max: number): MailFolderGroup[] {
  let budget = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 0
  return groups.map((group) => {
    const folders = group.folders.slice(0, budget)
    budget -= folders.length
    return { ...group, folders }
  })
}

function folderBadge(folder: MailFolder): ReactNode {
  return folder.error || (folder.unread ?? 0) > 0 ? <FolderBadge folder={folder} /> : undefined
}

function MailFolderList({ groups, selectedId, onSelect, maxFolders = 200, ...props }: MailFolderListProps) {
  const shownGroups = capFolders(groups, maxFolders)
  return (
    <SourceList data-slot="mail-folder-list" {...props}>
      {shownGroups.map((group) => (
        <SourceListGroup key={group.id} label={group.label} data-slot="mail-folder-group">
          {group.folders.map((folder) => (
            <SourceListItem
              key={folder.id}
              data-folder-kind={folder.kind ?? "folder"}
              icon={folder.icon ?? kindIcons[folder.kind ?? "folder"]}
              label={folder.name}
              description={folder.error ?? folder.description}
              badge={folderBadge(folder)}
              selected={folder.id === selectedId}
              disabled={folder.disabled}
              onClick={onSelect ? () => onSelect(folder.id) : undefined}
            />
          ))}
        </SourceListGroup>
      ))}
    </SourceList>
  )
}

export { MailFolderList }
