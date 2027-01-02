import { LookGrid, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { FileActorIcon, FileActorName, FileIcon, FileThumb } from "./file-icon"
import type { FileActor, FileKind } from "./file-model"

const kinds: FileKind[] = ["folder", "text", "image", "pdf", "apk", "audio", "video", "archive", "other"]
const names: Record<FileKind, string> = {
  folder: "Documents",
  text: "notes.md",
  image: "photo.jpg",
  pdf: "lease.pdf",
  apk: "shop.apk",
  audio: "call.m4a",
  video: "clip.mp4",
  archive: "backup.zip",
  other: "README",
}
const actors: FileActor[] = [
  { kind: "you", label: "You" },
  { kind: "agent", label: "Built-in agent" },
  { kind: "mcp", label: "Claude via MCP" },
  { kind: "skill", label: "greenleaf/activate-promos.ts" },
]

const meta = {
  title: "Components/Files/FileIcon",
  component: FileIcon,
  args: { name: "notes.md", kind: "text" },
} satisfies Meta<typeof FileIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Kinds: Story = {
  render: () => (
    <div className="grid gap-3">
      <Row>
        {kinds.map((kind) => (
          <FileIcon key={kind} name={names[kind]} kind={kind} />
        ))}
      </Row>
      <Row>
        {kinds.map((kind) => (
          <FileIcon key={kind} name={names[kind]} kind={kind} size="lg" />
        ))}
      </Row>
      <Row>
        {["notes.md", "trip.txt", "compose.yaml", "index.json", "notes.markdown"].map((name) => (
          <FileIcon key={name} name={name} kind="text" />
        ))}
      </Row>
    </div>
  ),
}

export const Thumbnails: Story = {
  render: () => (
    <div className="grid w-96 grid-cols-4 gap-2">
      {["IMG_0412.jpg", "IMG_0413.jpg", "card.png", "scan.jpg"].map((name) => (
        <FileThumb key={name} name={name} />
      ))}
      <FileThumb name="broken.jpg" src="https://example.com/missing.jpg" />
      <FileThumb name={text.unbroken} shape="wide" className="col-span-3" />
    </div>
  ),
}

export const Actors: Story = {
  render: () => (
    <div className="grid w-64 gap-2">
      <Row>
        {actors.map((actor) => (
          <FileActorIcon key={actor.kind} actor={actor} label={`Made by ${actor.label}`} />
        ))}
      </Row>
      {actors.map((actor) => (
        <FileActorName key={actor.kind} actor={actor} />
      ))}
      <FileActorName actor={{ kind: "skill", label: text.unbroken }} />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" className="w-64">
      <Row>
        <FileIcon name="ملاحظات.txt" kind="text" />
        <FileActorName actor={{ kind: "agent", label: "الوكيل المدمج" }} />
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        {kinds.map((kind) => (
          <FileIcon key={kind} name={names[kind]} kind={kind} />
        ))}
      </Row>
    </LookGrid>
  ),
}
