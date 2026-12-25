import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { FileQuestion, MoreHorizontal } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { IconButton } from "../button"
import { Empty } from "../empty"
import type { FileEntry } from "./file-model"
import { FilePreview } from "./file-preview"
import { sampleEntries, sampleFilesNow, sampleFileText } from "@popcan/storybook-kit"

const byId = (id: string): FileEntry =>
  sampleEntries.find((entry) => entry.id === id) ?? { id, name: id, kind: "other" }

const more = (
  <IconButton size="sm" label="More">
    <MoreHorizontal aria-hidden />
  </IconButton>
)

const editing = {
  editing: false,
  draft: sampleFileText,
  onDraftChange: fn(),
  onEdit: fn(),
  onSave: fn(),
  onCancel: fn(),
}

const meta = {
  title: "Components/Files/FilePreview",
  component: FilePreview,
  args: {
    entry: byId("shopping"),
    now: sampleFilesNow,
    location: "Shared folder/",
    agentAccess: "Can read and write",
    text: sampleFileText,
    textEditing: editing,
    onDownload: fn(),
    onCopyTo: fn(),
    actions: more,
  },
  decorators: [(Story) => <div className="w-80 rounded-xl bg-sidebar">{Story()}</div>],
} satisfies Meta<typeof FilePreview>

export default meta
type Story = StoryObj<typeof meta>

export const Text: Story = {}

function EditingDemo() {
  const [isEditing, setEditing] = useState(true)
  const [saved, setSaved] = useState(sampleFileText)
  const [draft, setDraft] = useState(sampleFileText)
  return (
    <FilePreview
      entry={byId("shopping")}
      now={sampleFilesNow}
      location="Shared folder/"
      text={saved}
      textEditing={{
        editing: isEditing,
        draft,
        onDraftChange: setDraft,
        onEdit: () => {
          setDraft(saved)
          setEditing(true)
        },
        onSave: () => {
          setSaved(draft)
          setEditing(false)
        },
        onCancel: () => setEditing(false),
      }}
    />
  )
}

export const Editing: Story = { render: () => <EditingDemo /> }

export const Saving: Story = { args: { textEditing: { ...editing, editing: true, saving: true } } }

export const Image: Story = { args: { entry: byId("card") } }

export const SensitiveImage: Story = {
  args: {
    entry: byId("passport"),
    location: "Shared folder/Documents/",
    agentAccess: "Ask me first",
    sensitiveNotice: "Looks like an ID document. Agents can't open it unless you allow it.",
  },
}

export const Pdf: Story = { args: { entry: byId("statement"), pdfPageText: "Page 1 of 2" } }

export const Apk: Story = {
  args: {
    entry: byId("apk"),
    location: "Phone 6.1″/Download/",
    agentAccess: "Through skills only",
    apk: { appName: "Test Shop", packageName: "com.example.testshop", color: "violet", onInstall: fn() },
  },
}

export const Audio: Story = {
  args: { entry: byId("call"), audio: { durationText: "0:52", onPlayToggle: fn() } },
}

export const AudioPlaying: Story = {
  args: { entry: byId("call"), audio: { durationText: "0:52", playing: true, onPlayToggle: fn() } },
}

export const FolderItem: Story = {
  args: { entry: byId("scans"), folderItemCount: 2, onOpen: fn() },
}

export const EmptyFolderItem: Story = {
  args: { entry: byId("scans"), folderItemCount: 0, onOpen: fn() },
}

export const MadeBySkill: Story = {
  args: { entry: byId("logcat"), text: "12-04 14:02:11.341 I Example: Offers loaded (7)\n" },
}

const nothingIcon = <FileQuestion />
const nothing = <Empty icon={nothingIcon} title="Nothing selected" description="Pick a file to preview it." />

export const NothingSelected: Story = { args: { entry: null, empty: nothing } }

export const LongNarrow: Story = {
  args: {
    entry: { id: "x", name: text.unbroken, kind: "text", size: 10, madeBy: { kind: "skill", label: text.unbroken } },
    location: `${text.long}/${text.unbroken}/`,
    text: `${text.unbroken}${text.unbroken}\n${text.long}`,
    agentAccess: text.long,
  },
  render: (args) => (
    <Narrow width={240}>
      <FilePreview {...args} />
    </Narrow>
  ),
}

export const EmptyText: Story = { args: { text: "" } }

export const Loading: Story = { args: { loading: true } }

export const RightToLeft: Story = {
  args: {
    entry: {
      id: "r",
      name: "قائمة التسوق.md",
      kind: "text",
      size: 1200,
      madeBy: { kind: "agent", label: "الوكيل المدمج" },
    },
    text: "# التسوق\n\n- حليب\n- خبز\n",
    location: "المجلد المشترك/",
    agentAccess: "يمكنه القراءة والكتابة",
    labels: {
      edit: "تعديل",
      download: "تنزيل",
      copyTo: "نسخ إلى…",
      where: "المكان",
      modified: "التعديل",
      madeBy: "بواسطة",
      agents: "الوكلاء",
    },
    kindLabels: { text: "نص" },
  },
  render: (args) => (
    <div dir="rtl">
      <FilePreview {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <FilePreview {...args} />
    </LookGrid>
  ),
}

export const PlainRows: Story = { args: { rows: "plain" } }

export const PlainRowsUnderATitle: Story = { args: { rows: "plain", hideHeader: true } }
