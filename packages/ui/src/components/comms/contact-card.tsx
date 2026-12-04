import { Bot, Copy, Mail, MessageSquare, Pencil, Phone, Plus, Smartphone, Tablet } from "lucide-react"
import { useId, type ComponentProps, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { Button, IconButton } from "../button"
import { Tag } from "../tag"
import { ContactAvatar } from "./contact-avatar"
import { previewText } from "./comms-format"

export interface ContactPhone {
  label: string
  value: string
}

export interface ContactEmail {
  label?: string
  value: string
}

export interface ContactDevice {
  id: string
  name: string
  kind?: "phone" | "tablet"
  synced: boolean
}

export const defaultContactCardLabels = {
  call: "Call",
  message: "Message",
  email: "Email",
  edit: "Edit",
  noPhone: "No phone number",
  noEmail: "No email address",
  details: "Details",
  devices: "On devices",
  note: "Note",
  copy: (value: string) => `Copy ${value}`,
  addToDevice: (device: string) => `Add to ${device}`,
}

export type ContactCardLabels = typeof defaultContactCardLabels

export interface ContactCardProps extends Omit<ComponentProps<"article">, "children"> {
  name: string
  seed?: string
  organization?: string
  phones?: readonly ContactPhone[]
  emails?: readonly ContactEmail[]
  devices?: readonly ContactDevice[]
  note?: string
  agentNote?: string
  notice?: ReactNode
  onCall?: (phone: string) => void
  onMessage?: (phone: string) => void
  onEmail?: (email: string) => void
  onEdit?: () => void
  onCopyValue?: (value: string) => void
  onAddToDevice?: (deviceId: string) => void
  maxRows?: number
  labels?: Partial<ContactCardLabels>
}

const noPhones: readonly ContactPhone[] = []
const noEmails: readonly ContactEmail[] = []
const noDevices: readonly ContactDevice[] = []

const icons = {
  phone: <Phone aria-hidden />,
  message: <MessageSquare aria-hidden />,
  mail: <Mail aria-hidden />,
  edit: <Pencil aria-hidden />,
}

function ActionTile({
  icon,
  label,
  disabledReason,
  onPress,
}: {
  icon: ReactNode
  label: string
  disabledReason?: string
  onPress?: () => void
}) {
  const disabled = !onPress || disabledReason !== undefined
  return (
    <Button
      data-slot="contact-card-action"
      disabled={disabled}
      title={disabledReason}
      onClick={onPress}
      className="min-h-14 w-full flex-col gap-1 rounded-xl px-2 py-2 text-xs [&_svg]:size-4.5"
    >
      {icon}
      <span className="max-w-full truncate">{label}</span>
      {disabledReason && <span className="sr-only">{`, ${disabledReason}`}</span>}
    </Button>
  )
}

function DetailRow({
  label: rawLabel,
  value,
  mono,
  copyLabel,
  onCopyValue,
}: {
  label: string
  value: string
  mono?: boolean
  copyLabel: (value: string) => string
  onCopyValue?: (value: string) => void
}) {
  const label = previewText(rawLabel, 100)
  const shown = previewText(value, 254)
  return (
    <div data-slot="contact-card-row" className="flex min-h-9 min-w-0 items-center gap-3 px-3 py-1">
      <dt className="w-20 shrink-0 truncate text-xs text-muted-foreground" title={label}>
        {label}
      </dt>
      <dd
        dir={mono ? "ltr" : "auto"}
        title={shown}
        className={cn("min-w-0 flex-1 truncate text-sm", mono && "font-mono tabular-nums")}
      >
        {shown}
      </dd>
      {onCopyValue && (
        <IconButton size="sm" label={copyLabel(shown)} onClick={() => onCopyValue(value)}>
          <Copy aria-hidden />
        </IconButton>
      )}
    </div>
  )
}

function ContactCard({
  name,
  seed,
  organization,
  phones = noPhones,
  emails = noEmails,
  devices = noDevices,
  note,
  agentNote,
  notice,
  onCall,
  onMessage,
  onEmail,
  onEdit,
  onCopyValue,
  onAddToDevice,
  maxRows = 20,
  labels: labelOverrides,
  className,
  ...props
}: ContactCardProps) {
  const labels = { ...defaultContactCardLabels, ...labelOverrides }
  const headingId = useId()
  const devicesId = useId()
  const shownName = previewText(name, 200)
  const rowCap = Math.max(1, Math.floor(maxRows))
  const shownPhones = phones.slice(0, rowCap)
  const shownEmails = emails.slice(0, rowCap)
  const firstPhone = shownPhones[0]?.value
  const firstEmail = shownEmails[0]?.value
  const synced = devices.filter((device) => device.synced).slice(0, 50)
  const unsynced = devices.filter((device) => !device.synced).slice(0, 50)
  const shownNote = note ? previewText(note, 1000) : ""
  const addable = onAddToDevice ? unsynced : []
  return (
    <article
      data-slot="contact-card"
      aria-labelledby={headingId}
      className={cn("grid min-w-0 content-start gap-4 p-4", className)}
      {...props}
    >
      {notice}
      <header className="grid min-w-0 justify-items-center gap-1 text-center">
        <ContactAvatar name={shownName} seed={seed} size="xl" className="mb-1" />
        <h2 id={headingId} dir="auto" title={shownName} className="max-w-full min-w-0 truncate text-base font-semibold">
          {shownName}
        </h2>
        {organization && (
          <p dir="auto" className="max-w-full min-w-0 truncate text-sm text-muted-foreground">
            {previewText(organization, 200)}
          </p>
        )}
      </header>
      <div className="grid grid-cols-4 gap-2">
        <ActionTile
          icon={icons.phone}
          label={labels.call}
          disabledReason={firstPhone ? undefined : labels.noPhone}
          onPress={onCall && firstPhone ? () => onCall(firstPhone) : undefined}
        />
        <ActionTile
          icon={icons.message}
          label={labels.message}
          disabledReason={firstPhone ? undefined : labels.noPhone}
          onPress={onMessage && firstPhone ? () => onMessage(firstPhone) : undefined}
        />
        <ActionTile
          icon={icons.mail}
          label={labels.email}
          disabledReason={firstEmail ? undefined : labels.noEmail}
          onPress={onEmail && firstEmail ? () => onEmail(firstEmail) : undefined}
        />
        <ActionTile icon={icons.edit} label={labels.edit} onPress={onEdit} />
      </div>
      {(shownPhones.length > 0 || shownEmails.length > 0 || shownNote) && (
        <dl
          data-slot="contact-card-details"
          aria-label={labels.details}
          className="grid min-w-0 divide-y divide-border rounded-xl bg-surface shadow-raise"
        >
          {shownPhones.map((phone) => (
            <DetailRow
              key={`phone-${phone.label}-${phone.value}`}
              label={phone.label}
              value={phone.value}
              mono
              copyLabel={labels.copy}
              onCopyValue={onCopyValue}
            />
          ))}
          {shownEmails.map((email) => (
            <DetailRow
              key={`email-${email.value}`}
              label={email.label ?? labels.email}
              value={email.value}
              copyLabel={labels.copy}
              onCopyValue={onCopyValue}
            />
          ))}
          {shownNote && (
            <div data-slot="contact-card-row" className="flex min-h-9 min-w-0 items-start gap-3 px-3 py-2">
              <dt className="w-20 shrink-0 truncate text-xs text-muted-foreground">{labels.note}</dt>
              <dd dir="auto" className="min-w-0 flex-1 text-sm whitespace-pre-wrap [overflow-wrap:anywhere]">
                {shownNote}
              </dd>
            </div>
          )}
        </dl>
      )}
      {(synced.length > 0 || addable.length > 0) && (
        <section aria-labelledby={devicesId} className="grid min-w-0 gap-1.5">
          <h3 id={devicesId} className="px-1 text-xs font-semibold text-muted-foreground">
            {labels.devices}
          </h3>
          <ul className="flex min-w-0 flex-wrap gap-1.5">
            {synced.map((device) => (
              <li key={device.id} data-slot="contact-card-device" data-synced="" className="min-w-0 max-w-full">
                <Tag>
                  {device.kind === "tablet" ? <Tablet aria-hidden /> : <Smartphone aria-hidden />}
                  <span dir="auto" className="min-w-0 truncate" title={previewText(device.name, 100)}>
                    {previewText(device.name, 100)}
                  </span>
                </Tag>
              </li>
            ))}
            {onAddToDevice &&
              addable.map((device) => (
                <li key={device.id} data-slot="contact-card-device" className="min-w-0 max-w-full">
                  <Button
                    size="sm"
                    variant="quiet"
                    aria-label={labels.addToDevice(previewText(device.name, 100))}
                    onClick={() => onAddToDevice(device.id)}
                    className="inset-ring inset-ring-border"
                  >
                    <Plus aria-hidden />
                    <span dir="auto" className="min-w-0 truncate">
                      {previewText(device.name, 100)}
                    </span>
                  </Button>
                </li>
              ))}
          </ul>
        </section>
      )}
      {agentNote && (
        <p
          data-slot="contact-card-agent"
          dir="auto"
          className="flex min-w-0 items-start gap-2 rounded-lg bg-agent-soft px-3 py-2 text-xs text-agent [overflow-wrap:anywhere] [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0"
        >
          <Bot aria-hidden />
          <span className="min-w-0">{previewText(agentNote, 500)}</span>
        </p>
      )}
    </article>
  )
}

export { ContactCard }
