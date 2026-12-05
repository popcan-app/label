import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Folder, Power, SearchX } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import type { SortState } from "../data-display/table"
import { Empty } from "../empty"
import { LoadError } from "../load-error"
import { FileBrowser } from "./file-browser"
import type { FileEntry } from "./file-model"
import { sampleEntries, sampleImages, sampleFilesNow } from "@popcan/storybook-kit"

const meta = {
  title: "Components/Files/FileBrowser",
  component: FileBrowser,
  args: {
    label: "Files",
    entries: sampleEntries,
    now: sampleFilesNow,
    selectedId: "shopping",
    onSelect: fn(),
    onOpen: fn(),
    checkedIds: [],
    onCheckedIdsChange: fn(),
    onSortChange: fn(),
  },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof FileBrowser>

export default meta
type Story = StoryObj<typeof meta>

const folderIcon = <Folder />
const emptyFolder = (
  <Empty icon={folderIcon} title="This folder is empty" description="Drop files here to upload them." />
)
const searchIcon = <SearchX />
const noMatches = <Empty icon={searchIcon} title="No files match" description="Try another name." />
const powerIcon = <Power />
const asleepNotice = (
  <Empty
    icon={powerIcon}
    title="Tablet 11″ is asleep"
    description="Wake it to browse its files. The last listing is shown below."
  />
)
const listError = (
  <LoadError title="Could not list this folder" description="The device stopped answering." onRetry={fn()} />
)

export const List: Story = { args: { onAction: fn() } }

export const Grid: Story = { args: { view: "grid", onAction: fn() } }

export const GridWithoutActions: Story = { args: { view: "grid", onCheckedIdsChange: undefined } }

export const OnlySomeActions: Story = {
  args: {
    view: "grid",
    onAction: fn(),
    fileActions: (entry: FileEntry) => (entry.kind === "folder" ? ["open"] : ["download", "copy"]),
  },
}

function BrowsingDemo({ view }: { view: "list" | "grid" }) {
  const [selectedId, setSelectedId] = useState<string | null>("shopping")
  const [checkedIds, setCheckedIds] = useState<string[]>(["trip", "statement"])
  const [sort, setSort] = useState<SortState | null>(null)
  return (
    <FileBrowser
      label="Files"
      view={view}
      entries={sampleEntries}
      now={sampleFilesNow}
      selectedId={selectedId}
      onSelect={(entry) => setSelectedId(entry.id)}
      onOpen={fn()}
      checkedIds={checkedIds}
      onCheckedIdsChange={setCheckedIds}
      sort={sort}
      onSortChange={setSort}
      onAction={fn()}
    />
  )
}

export const Interactive: Story = { render: () => <BrowsingDemo view="list" /> }

export const InteractiveGrid: Story = { render: () => <BrowsingDemo view="grid" /> }

export const Sorted: Story = { args: { sort: { column: "size", direction: "desc" } } }

export const WithSystemFolders: Story = { args: { showSystem: true } }

export const Checked: Story = { args: { checkedIds: ["trip", "statement", "card"] } }

export const Loading: Story = { args: { loading: true } }

export const LoadingGrid: Story = { args: { loading: true, view: "grid" } }

export const EmptyFolder: Story = { args: { entries: [], empty: emptyFolder } }

export const FilteredEmpty: Story = { args: { query: "zzz", filteredEmpty: noMatches } }

export const Asleep: Story = { args: { asleep: asleepNotice, onCheckedIdsChange: undefined } }

export const LoadFailed: Story = { args: { error: listError } }

const photos = sampleImages(120)

function PagedDemo() {
  const [page, setPage] = useState(1)
  return (
    <FileBrowser
      label="Photos"
      view="grid"
      entries={photos}
      now={sampleFilesNow}
      paging={{ page, pageSize: 24, onPageChange: setPage }}
    />
  )
}

export const ManyPaged: Story = { render: () => <PagedDemo /> }

export const GridFixedColumns: Story = {
  args: { view: "grid", entries: sampleImages(14), columns: 4, pageRows: 2, selectedId: "img-5" },
}

export const GridRightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <FileBrowser {...args} view="grid" entries={sampleImages(10)} selectedId="img-0" />
    </div>
  ),
}

export const ManyCapped: Story = { args: { entries: photos, maxItems: 30 } }

const longEntries: FileEntry[] = [
  {
    id: "long",
    name: text.long,
    kind: "text",
    size: 12,
    modifiedAt: sampleFilesNow,
    sensitive: true,
    madeBy: { kind: "skill", label: text.long },
  },
  {
    id: "unbroken",
    name: `${text.unbroken}.pdf`,
    kind: "pdf",
    size: 9_999_999_999,
    modifiedAt: sampleFilesNow - 400 * 86_400_000,
  },
  ...many(3, (index) => ({ id: `d${index}`, name: `${text.unbroken}-${index}`, kind: "folder" as const })),
]

export const LongNamesNarrow: Story = {
  args: { entries: longEntries },
  render: (args) => (
    <Narrow width={320}>
      <FileBrowser {...args} />
    </Narrow>
  ),
}

export const LongNamesGridNarrow: Story = {
  args: { entries: longEntries, view: "grid" },
  render: (args) => (
    <Narrow width={300}>
      <FileBrowser {...args} />
    </Narrow>
  ),
}

const rtlEntries: FileEntry[] = [
  { id: "d", name: "المستندات", kind: "folder" },
  {
    id: "t",
    name: "قائمة التسوق.md",
    kind: "text",
    size: 1200,
    modifiedAt: sampleFilesNow - 3_600_000,
    madeBy: { kind: "agent", label: "الوكيل المدمج" },
  },
  { id: "i", name: "صورة.jpg", kind: "image", size: 48_000, modifiedAt: sampleFilesNow - 86_400_000 * 3 },
]

export const RightToLeft: Story = {
  args: {
    entries: rtlEntries,
    selectedId: "t",
    onAction: fn(),
    actionLabels: { trigger: (name: string) => `المزيد لـ ${name}` },
    labels: {
      name: "الاسم",
      size: "الحجم",
      modified: "التعديل",
      selectAll: "تحديد الكل",
      sensitive: "حساس",
      folder: "مجلد",
    },
  },
  render: (args) => (
    <div dir="rtl" className="grid gap-6">
      <FileBrowser {...args} />
      <FileBrowser {...args} view="grid" />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { entries: sampleEntries.slice(0, 6), checkedIds: ["trip"] },
  render: (args) => (
    <LookGrid>
      <FileBrowser {...args} />
    </LookGrid>
  ),
}
