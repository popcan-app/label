import {
  Breadcrumbs,
  BulkBar,
  Button,
  CopyMoveDialog,
  DeleteFilesDialog,
  Empty,
  FileActionsMenu,
  FileBrowser,
  fileBrowserLabels,
  FilePreview,
  IconButton,
  Input,
  NewFolderDialog,
  RenameDialog,
  SegmentedControl,
  SegmentedControlItem,
  StorageTree,
  UploadDialog,
  type ConflictPolicy,
  type DropZoneItem,
  type FileAction,
  type FileBrowserView,
  type FileEntry,
  type StorageRoot,
  type StorageSelection,
  type TransferMode,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Cloud,
  FileQuestion,
  Folder,
  FolderPlus,
  Power,
  Search,
  SearchX,
  Smartphone,
  Tablet,
  Upload,
} from "lucide-react"
import { useCallback, useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

const kb = 1024
const gb = 1024 * 1024 * 1024
const now = Date.UTC(2026, 11, 4, 15, 0)
const at = (month: number, day: number, hour = 12, minute = 0) => Date.UTC(2026, month - 1, day, hour, minute)

type RootId = "shared" | "phone" | "tablet" | "daily"

interface Extra {
  text?: string
  packageName?: string
  duration?: string
}

interface Item extends FileEntry {
  extra?: Extra
}

const item = (
  name: string,
  kind: FileEntry["kind"],
  sizeKb: number,
  modifiedAt: number,
  more: Partial<Item> = {},
): Item => ({
  id: name,
  name,
  kind,
  size: kind === "folder" ? undefined : sizeKb * kb,
  modifiedAt,
  ...more,
})

const photos = Array.from({ length: 9 }, (_, i) =>
  item(
    `IMG_20261${i < 5 ? "203" : "201"}_${1400 + i * 37}.jpg`,
    "image",
    2100 + i * 130,
    i < 5 ? at(12, 3, 18, i) : at(12, 1, 10, i),
  ),
)

const camera = Array.from({ length: 6 }, (_, i) =>
  item(
    `PXL_202612${String(4 - (i >> 1)).padStart(2, "0")}_${1000 + i * 91}.jpg`,
    "image",
    3100 + i * 70,
    at(12, 4 - (i >> 1), 9, i),
  ),
)

interface Volume {
  label: string
  subtitle: string
  icon: ReactNode
  used: number
  total: number
  asleep?: boolean
  folders: Record<string, Item[]>
}

const volumes: Record<RootId, Volume> = {
  shared: {
    label: "Shared folder",
    subtitle: "On lab.example.net · synced to all devices",
    icon: <Cloud />,
    used: 38,
    total: 200,
    folders: {
      "": [
        item("Documents", "folder", 0, at(12, 4, 9)),
        item("Photos", "folder", 0, at(12, 3)),
        item("Scans", "folder", 0, at(12, 2)),
        item("shopping-list.md", "text", 1.2, at(12, 4, 14, 10), {
          madeBy: { kind: "agent", label: "Built-in agent" },
          extra: { text: "# Shopping\n\n- Milk (€0.99 at Greenleaf until Sunday)\n- Bread\n- Coffee beans\n" },
        }),
        item("trip-plan.txt", "text", 3.4, at(12, 3, 19), {
          madeBy: { kind: "mcp", label: "Claude via MCP" },
          extra: { text: "Train 08:12 to Example City, platform 4.\nHotel: check-in after 15:00.\n" },
        }),
        item("statement-2026-11.pdf", "pdf", 182, at(12, 3, 8), { madeBy: { kind: "agent", label: "Built-in agent" } }),
        item("greenleaf-card.png", "image", 48, at(12, 1)),
      ],
      Documents: [
        item("lease.pdf", "pdf", 940, at(10, 2)),
        item("passport-scan.jpg", "image", 1820, at(9, 12), { sensitive: true }),
        item("notes.md", "text", 0.8, at(11, 30), { extra: { text: "Ideas for the weekend\n" } }),
      ],
      Photos: photos,
      Scans: [item("receipt-earbuds.jpg", "image", 640, at(12, 2)), item("warranty.pdf", "pdf", 210, at(12, 2))],
    },
  },
  phone: {
    label: "Phone 6.1″",
    subtitle: "Internal storage",
    icon: <Smartphone />,
    used: 18.4,
    total: 32,
    folders: {
      "": [
        item("DCIM", "folder", 0, at(12, 4, 9)),
        item("Download", "folder", 0, at(12, 4, 10)),
        item("Documents", "folder", 0, at(11, 20)),
        item("Pictures", "folder", 0, at(12, 1)),
        item("Android", "folder", 0, at(12, 4, 8), { system: true }),
      ],
      DCIM: camera,
      Download: [
        item("testshop-0.9.0.apk", "apk", 42800, at(12, 4, 11), { extra: { packageName: "com.example.testshop" } }),
        item("menu-cafe-example.pdf", "pdf", 1300, at(12, 3)),
        item("logcat-1402.txt", "text", 88, at(12, 4, 14, 2), {
          madeBy: { kind: "skill", label: "greenleaf/activate-promos.ts" },
          extra: {
            text: "12-04 14:02:11.341  2210  2210 I Greenleaf: Offers loaded (7)\n12-04 14:02:12.020  2210  2244 W Greenleaf: promo_dairy already active\n",
          },
        }),
      ],
      Documents: [item("boarding-pass.pdf", "pdf", 120, at(11, 20))],
      Pictures: [item("Screenshots", "folder", 0, at(12, 1))],
      Android: [
        item("data", "folder", 0, at(12, 4, 8), { system: true }),
        item("media", "folder", 0, at(12, 4, 8), { system: true }),
      ],
    },
  },
  tablet: {
    label: "Tablet 11″",
    subtitle: "Internal storage · asleep",
    icon: <Tablet />,
    used: 9.1,
    total: 64,
    asleep: true,
    folders: {
      "": [item("Download", "folder", 0, at(11, 28)), item("Books", "folder", 0, at(11, 2))],
      Download: [item("weekly-digest.pdf", "pdf", 640, at(11, 28))],
      Books: [],
    },
  },
  daily: {
    label: "Daily",
    subtitle: "Internal storage",
    icon: <Smartphone />,
    used: 21,
    total: 64,
    folders: {
      "": [
        item("DCIM", "folder", 0, at(12, 2)),
        item("Download", "folder", 0, at(12, 4, 9)),
        item("Recordings", "folder", 0, at(12, 4, 14, 40)),
      ],
      DCIM: [item("IMG_0412.jpg", "image", 2800, at(12, 2))],
      Download: [item("parcel-label.pdf", "pdf", 95, at(12, 4, 9))],
      Recordings: [item("call-clinic-1440.m4a", "audio", 820, at(12, 4, 14, 40), { extra: { duration: "0:52" } })],
    },
  },
}

const rootIds = Object.keys(volumes) as RootId[]

const roots: StorageRoot[] = rootIds.map((id) => {
  const v = volumes[id]
  return {
    id,
    label: v.label,
    subtitle: v.subtitle,
    icon: v.icon,
    tone: id === "shared" ? "primary" : "muted",
    used: v.used * gb,
    total: v.total * gb,
    folders: (v.folders[""] ?? [])
      .filter((f) => f.kind === "folder")
      .map((f) => ({ id: f.name, name: f.name, system: f.system })),
  }
})

const isRoot = (id: string): id is RootId => id in volumes

const folderIcon = <Folder />
const searchIcon = <SearchX />
const powerIcon = <Power />
const previewIcon = <FileQuestion />

type Transfer = (mode: TransferMode, ids: string[]) => void
type OnAction = (action: FileAction, entryId: string) => void

const inspectorActions: readonly FileAction[] = ["rename", "move", "delete"]
const downloadFile = fn()
const renameFile = fn()
const deleteFiles = fn()

const previewEmpty = <Empty icon={previewIcon} title="Nothing selected" description="Pick a file to preview it." />
const folderEmpty = (
  <Empty icon={folderIcon} title="This folder is empty" description="Drop files here to upload them." />
)
const noMatches = <Empty icon={searchIcon} title="No files match" description="Try another name." />
const searchStart = <Search aria-hidden />
const noChecked: string[] = []
const noItems: Item[] = []

const asleepNotices: Partial<Record<RootId, ReactNode>> = Object.fromEntries(
  rootIds
    .filter((id) => volumes[id].asleep)
    .map((id) => [
      id,
      <Empty
        key={id}
        icon={powerIcon}
        title={`${volumes[id].label} is asleep`}
        description="Wake it to browse its files. The last listing is shown below."
      />,
    ]),
)

const mb = 1024 * kb

const uploadTrigger = (
  <Button variant="primary">
    <Upload aria-hidden />
    Upload
  </Button>
)

const newFolderTrigger = (
  <IconButton label="New folder">
    <FolderPlus aria-hidden />
  </IconButton>
)

const transferLabels = {
  title: (mode: TransferMode, count: number) =>
    mode === "copy"
      ? count === 1
        ? "Copy 1 item"
        : `Copy ${count} items`
      : count === 1
        ? "Move 1 item"
        : `Move ${count} items`,
  destination: "Destination",
  noDestination: "Choose a folder.",
  sameFolder: "The items are already in this folder.",
  to: (where: string) => `To ${where}`,
  conflicts: (count: number) =>
    count === 1
      ? "1 item has the same name as one already there."
      : `${count} items have the same name as ones already there.`,
  keepBoth: "Keep both",
  keepBothDescription: "Add a number to the new name",
  replace: "Replace",
  replaceDescription: "Overwrite what is there",
  skip: "Skip",
  skipDescription: "Leave those items out",
  confirm: (mode: TransferMode) => (mode === "copy" ? "Copy" : "Move"),
  retry: "Try again",
  cancel: "Cancel",
  progress: (mode: TransferMode) => (mode === "copy" ? "Copying" : "Moving"),
  errorTitle: "Couldn't finish",
}

const newFolderLabels = {
  title: "New folder",
  name: "Name",
  placeholder: "Untitled folder",
  create: "Create",
  cancel: "Cancel",
  empty: "Enter a name.",
  invalid: "Names can't contain / \\ : * ? \" < > | or end with a dot.",
  tooLong: "Names can be up to 255 characters.",
  exists: "A folder or file with this name already exists here.",
}

const uploadLabels = {
  title: "Upload files",
  dropTitle: "Drop files here",
  dropActiveTitle: "Release to upload",
  choose: "Choose files",
  limits: () => "Up to 20 files, 100 MB each",
  summary: (done: number, total: number) => `${done} of ${total} uploaded`,
  cancel: "Cancel",
  done: "Done",
}

type ToolbarDialog = "upload" | "folder"

interface FilesToolbarProps {
  where: string
  entries: readonly Item[]
  disabled: boolean
  initialDialog?: ToolbarDialog
}

const sampleUploads: DropZoneItem[] = [
  { id: "u1", name: "receipt-earbuds.jpg", size: 640 * kb, status: "done" },
  { id: "u2", name: "lease-2027.pdf", size: 2400 * kb, status: "uploading", progress: 0.62 },
  { id: "u3", name: "warranty.pdf", size: 210 * kb, status: "queued" },
]

function FilesToolbar({ where, entries, disabled, initialDialog }: FilesToolbarProps) {
  const [uploads, setUploads] = useState<DropZoneItem[]>(initialDialog === "upload" ? sampleUploads : [])
  const [folderOpen, setFolderOpen] = useState(initialDialog === "folder")
  return (
    <>
      <UploadDialog
        defaultOpen={initialDialog === "upload"}
        trigger={uploadTrigger}
        destination={`To ${where}`}
        maxSize={100 * mb}
        maxFiles={20}
        disabled={disabled}
        items={uploads}
        labels={uploadLabels}
        onUpload={(accepted) =>
          setUploads((all) => [
            ...all,
            ...accepted.map((file, index) => ({
              id: `${all.length + index}-${file.name}`,
              name: file.name,
              size: file.size,
              status: "done" as const,
            })),
          ])
        }
        onRemove={(id) => setUploads((all) => all.filter((upload) => upload.id !== id))}
        onCancel={() => setUploads([])}
        onDone={() => setUploads([])}
      />
      <NewFolderDialog
        open={folderOpen}
        onOpenChange={setFolderOpen}
        trigger={newFolderTrigger}
        location={`In ${where}`}
        existingNames={entries.map((f) => f.name)}
        labels={newFolderLabels}
        onCreate={() => setFolderOpen(false)}
      />
    </>
  )
}

interface TransferState {
  mode: TransferMode
  ids: string[]
  destination?: StorageSelection
}

interface FilesTransferProps {
  transfer: TransferState
  entries: readonly Item[]
  rootId: RootId
  path: string
  onClose: () => void
  onDone: () => void
}

function FilesTransfer({ transfer, entries, rootId, path, onClose, onDone }: FilesTransferProps) {
  const [destination, setDestination] = useState<StorageSelection | null>(transfer.destination ?? null)
  const [policy, setPolicy] = useState<ConflictPolicy>("keep-both")
  const names = transfer.ids.map((id) => entries.find((f) => f.id === id)?.name ?? id)
  const target = destination && isRoot(destination.rootId) ? volumes[destination.rootId] : null
  const there = destination && target ? (target.folders[destination.folderId ?? ""] ?? []).map((f) => f.name) : []
  const conflicts = names.filter((name) => there.includes(name)).length
  return (
    <CopyMoveDialog
      defaultOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      mode={transfer.mode}
      itemCount={names.length}
      itemName={names.length > 2 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : names.join(", ")}
      roots={roots}
      source={{ rootId, folderId: path || undefined }}
      destination={destination}
      onDestinationChange={setDestination}
      conflicts={conflicts}
      conflictPolicy={policy}
      onConflictPolicyChange={setPolicy}
      labels={transferLabels}
      onConfirm={onDone}
    />
  )
}

interface FilesInspectorProps {
  entry: Item | null
  loading: boolean
  location: string
  agentAccess: string
  text: string
  folderItems: number
  onSaveText: (text: string) => void
  onOpenFolder: (name: string) => void
  onTransfer: Transfer
  onAction: OnAction
}

function FilesInspector({
  entry,
  loading,
  location,
  agentAccess,
  text,
  folderItems,
  onSaveText,
  onOpenFolder,
  onTransfer,
  onAction,
}: FilesInspectorProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(text)
  const pages = entry?.kind === "pdf" ? Math.max(1, Math.round((entry.size ?? 0) / kb / 90)) : 1
  const more = useMemo(
    () =>
      entry ? (
        <FileActionsMenu entryId={entry.id} name={entry.name} actions={inspectorActions} onAction={onAction} />
      ) : undefined,
    [entry, onAction],
  )
  return (
    <FilePreview
      entry={entry}
      now={now}
      loading={loading}
      location={location}
      agentAccess={agentAccess}
      sensitiveNotice={
        entry?.sensitive ? "Looks like an ID document. Agents can't open it unless you allow it." : undefined
      }
      empty={previewEmpty}
      text={text}
      textEditing={
        entry?.kind === "text"
          ? {
              editing,
              draft,
              onDraftChange: setDraft,
              onEdit: () => {
                setDraft(text)
                setEditing(true)
              },
              onSave: () => {
                onSaveText(draft)
                setEditing(false)
              },
              onCancel: () => setEditing(false),
            }
          : undefined
      }
      pdfPageText={`Page 1 of ${pages}`}
      apk={
        entry?.extra?.packageName
          ? { appName: "Test Shop", packageName: entry.extra.packageName, color: "violet", onInstall: fn() }
          : undefined
      }
      audio={entry?.extra?.duration ? { durationText: entry.extra.duration, onPlayToggle: fn() } : undefined}
      folderItemCount={entry?.kind === "folder" ? folderItems : undefined}
      onOpen={entry?.kind === "folder" ? () => onOpenFolder(entry.name) : undefined}
      onDownload={entry?.kind === "folder" ? undefined : fn()}
      onCopyTo={entry ? () => onTransfer("copy", [entry.id]) : undefined}
      actions={more}
    />
  )
}

interface FilesPageProps {
  initialRoot?: RootId
  initialPath?: string
  initialSelected?: string | null
  initialView?: FileBrowserView
  initialChecked?: string[]
  initialTransfer?: TransferState
  initialRename?: string
  initialDelete?: string[]
  initialDialog?: ToolbarDialog
  loading?: boolean
}

function firstSelectable(list: readonly Item[]): string | null {
  return (list.find((f) => f.kind !== "folder") ?? list[0])?.id ?? null
}

function FilesPage({
  initialRoot = "shared",
  initialPath = "",
  initialSelected = "shopping-list.md",
  initialView = "list",
  initialChecked = noChecked,
  initialTransfer,
  initialRename,
  initialDelete,
  initialDialog,
  loading = false,
}: FilesPageProps) {
  const [rootId, setRootId] = useState<RootId>(initialRoot)
  const [path, setPath] = useState(initialPath)
  const [selected, setSelected] = useState<string | null>(initialSelected)
  const [view, setView] = useState<FileBrowserView>(initialView)
  const [query, setQuery] = useState("")
  const [checked, setChecked] = useState<string[]>(initialChecked)
  const [texts, setTexts] = useState<Record<string, string>>({})
  const [transfer, setTransfer] = useState<TransferState | null>(initialTransfer ?? null)
  const [renaming, setRenaming] = useState<string | null>(initialRename ?? null)
  const [deleting, setDeleting] = useState<string[] | null>(initialDelete ?? null)

  const volume = volumes[rootId]
  const entries = volume.folders[path] ?? noItems
  const visible = entries.filter((f) => !f.system && f.name.toLowerCase().includes(query.trim().toLowerCase()))
  const current = entries.find((f) => f.id === selected) ?? null
  const textKey = current ? `${rootId}/${path}/${current.id}` : ""
  const currentText = current ? (texts[textKey] ?? current.extra?.text ?? "") : ""

  const go = useCallback((nextRoot: RootId, nextPath: string) => {
    const list = volumes[nextRoot].folders[nextPath] ?? []
    setRootId(nextRoot)
    setPath(nextPath)
    setSelected(firstSelectable(list.filter((f) => !f.system)))
    setChecked([])
  }, [])

  const onTree = (selection: StorageSelection) => {
    if (isRoot(selection.rootId)) go(selection.rootId, selection.folderId ?? "")
  }

  const open = (entry: FileEntry) => {
    if (entry.kind === "folder") go(rootId, entry.name)
  }

  const startTransfer = useCallback<Transfer>((mode, ids) => setTransfer({ mode, ids }), [])
  const onAction = useCallback<OnAction>(
    (action, id) => {
      const entry = entries.find((f) => f.id === id)
      if (!entry) return
      if (action === "open" && entry.kind === "folder") go(rootId, entry.name)
      else if (action === "download") downloadFile(id)
      else if (action === "rename") setRenaming(id)
      else if (action === "copy" || action === "move") startTransfer(action, [id])
      else if (action === "delete") setDeleting([id])
    },
    [entries, go, rootId, startTransfer],
  )
  const saveText = useCallback((value: string) => setTexts((all) => ({ ...all, [textKey]: value })), [textKey])
  const openFolder = useCallback((name: string) => go(rootId, name), [go, rootId])

  const segments = [{ id: "", label: volume.label }, ...(path ? [{ id: path, label: path }] : [])]
  const location = `${volume.label}/${path ? `${path}/` : ""}`
  const agentAccess = current?.sensitive
    ? "Ask me first"
    : rootId === "shared"
      ? "Can read and write"
      : "Through skills only"
  const folderItems = current?.kind === "folder" ? (volume.folders[current.name] ?? []).length : 0

  const inspector = useMemo(
    () => (
      <FilesInspector
        key={textKey}
        entry={current}
        loading={loading}
        location={location}
        agentAccess={agentAccess}
        text={currentText}
        folderItems={folderItems}
        onSaveText={saveText}
        onOpenFolder={openFolder}
        onTransfer={startTransfer}
        onAction={onAction}
      />
    ),
    [
      textKey,
      current,
      loading,
      location,
      agentAccess,
      currentText,
      folderItems,
      saveText,
      openFolder,
      startTransfer,
      onAction,
    ],
  )

  const tabs = useMemo(
    () => (
      <SegmentedControl
        aria-label="View"
        value={view}
        onValueChange={(value) => setView(value === "grid" ? "grid" : "list")}
      >
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
      </SegmentedControl>
    ),
    [view],
  )

  const where = path ? `${volume.label} / ${path}` : volume.label
  const renamed = renaming ? (entries.find((f) => f.id === renaming) ?? null) : null
  const asleep = Boolean(volume.asleep)
  const toolbar = useMemo(
    () => <FilesToolbar where={where} entries={entries} disabled={asleep} initialDialog={initialDialog} />,
    [where, entries, asleep, initialDialog],
  )

  return (
    <PageShell
      section="files"
      subtitle={volume.label}
      tabs={tabs}
      actions={toolbar}
      inspector={inspector}
      inspectorLabel="Preview"
      status={`${fileBrowserLabels.itemCount(visible.length)} · ${volume.used} of ${volume.total} GB used`}
    >
      <div className="flex h-full min-h-0 min-w-0">
        <div className="w-62.5 shrink-0 overflow-y-auto border-e border-border bg-background p-2">
          <StorageTree
            label="Storage"
            roots={roots}
            selected={{ rootId, folderId: path || undefined }}
            onSelect={onTree}
          />
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex min-h-9.5 min-w-0 flex-wrap items-center gap-2 border-b border-border px-3 py-1.5">
            <Breadcrumbs className="min-w-0 flex-1" segments={segments} onNavigate={(id) => go(rootId, id)} />
            <Input
              type="search"
              variant="search"
              className="w-45"
              start={searchStart}
              placeholder="Find in folder"
              aria-label="Find in folder"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-2.5 py-1.5">
            <FileBrowser
              label="Files"
              view={view}
              entries={entries}
              query={query}
              now={now}
              loading={loading}
              selectedId={selected}
              onSelect={(entry) => setSelected(entry.id)}
              onOpen={open}
              checkedIds={checked}
              onCheckedIdsChange={setChecked}
              onAction={onAction}
              empty={folderEmpty}
              filteredEmpty={noMatches}
              asleep={asleepNotices[rootId]}
            />
          </div>
          {checked.length > 0 ? (
            <div className="min-w-0 px-2.5 py-2">
              <BulkBar
                count={checked.length}
                onDownload={fn()}
                onCopy={() => startTransfer("copy", checked)}
                onMove={() => startTransfer("move", checked)}
                onDelete={() => setDeleting(checked)}
                onClear={() => setChecked([])}
              />
            </div>
          ) : null}
        </div>
      </div>
      {renamed ? (
        <RenameDialog
          open
          onOpenChange={(isOpen) => {
            if (!isOpen) setRenaming(null)
          }}
          location={`In ${where}`}
          name={renamed.name}
          folder={renamed.kind === "folder"}
          existingNames={entries.map((f) => f.name)}
          onRename={(name) => {
            renameFile(renamed.id, name)
            setRenaming(null)
          }}
        />
      ) : null}
      {deleting ? (
        <DeleteFilesDialog
          open
          onOpenChange={(isOpen) => {
            if (!isOpen) setDeleting(null)
          }}
          items={deleting.map((id) => ({ id, name: entries.find((f) => f.id === id)?.name ?? id }))}
          onConfirm={() => {
            deleteFiles(deleting)
            setDeleting(null)
            setChecked((all) => all.filter((id) => !deleting.includes(id)))
          }}
        />
      ) : null}
      {transfer ? (
        <FilesTransfer
          transfer={transfer}
          entries={entries}
          rootId={rootId}
          path={path}
          onClose={() => setTransfer(null)}
          onDone={() => {
            setTransfer(null)
            setChecked([])
          }}
        />
      ) : null}
    </PageShell>
  )
}

const meta = {
  title: "Pages/Files",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <FilesPage /> }

export const GridOfPhotos: Story = {
  render: () => (
    <FilesPage
      initialPath="Photos"
      initialView="grid"
      initialSelected={photos[0]?.id ?? null}
      initialChecked={photos.slice(1, 4).map((p) => p.id)}
    />
  ),
}

export const DeviceDownloads: Story = {
  render: () => <FilesPage initialRoot="phone" initialPath="Download" initialSelected="testshop-0.9.0.apk" />,
}

export const AsleepDevice: Story = {
  render: () => <FilesPage initialRoot="tablet" initialSelected="Download" />,
}

export const EmptyFolder: Story = {
  render: () => <FilesPage initialRoot="tablet" initialPath="Books" initialSelected={null} />,
}

export const Loading: Story = { render: () => <FilesPage loading /> }

export const MoveDialog: Story = {
  render: () => (
    <FilesPage
      initialChecked={["trip-plan.txt", "statement-2026-11.pdf"]}
      initialTransfer={{ mode: "move", ids: ["trip-plan.txt", "statement-2026-11.pdf"] }}
    />
  ),
}

export const CopyWithConflicts: Story = {
  render: () => (
    <FilesPage
      initialRoot="phone"
      initialSelected="Documents"
      initialTransfer={{ mode: "copy", ids: ["Documents"], destination: { rootId: "shared" } }}
    />
  ),
}

export const UploadFiles: Story = { render: () => <FilesPage initialDialog="upload" /> }

export const NewFolder: Story = { render: () => <FilesPage initialDialog="folder" /> }

export const RenameItem: Story = { render: () => <FilesPage initialRename="trip-plan.txt" /> }

export const DeleteItems: Story = {
  render: () => (
    <FilesPage
      initialChecked={["trip-plan.txt", "statement-2026-11.pdf"]}
      initialDelete={["trip-plan.txt", "statement-2026-11.pdf"]}
    />
  ),
}
