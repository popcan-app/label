import {
  Bell,
  Bot,
  Box,
  CalendarDays,
  Code,
  CreditCard,
  Database,
  Folder,
  Globe,
  HardDriveDownload,
  Heart,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  Mail,
  MessageSquare,
  Newspaper,
  Phone,
  Server,
  Settings,
  Smartphone,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react"

export type SectionId =
  | "home"
  | "inbox"
  | "devices"
  | "apps"
  | "files"
  | "network"
  | "backups"
  | "mail"
  | "sip"
  | "contacts"
  | "calendar"
  | "wallet"
  | "vault"
  | "data"
  | "agentdata"
  | "agent"
  | "tasks"
  | "skills"
  | "usage"
  | "settings"
  | "achievements"
  | "news"
  | "hosting"
  | "support"

export interface Section {
  id: SectionId
  label: string
  icon: LucideIcon
  count?: number
  countText?: string
  countLabel?: string
  countAgent?: boolean
  live?: boolean
}

export interface SectionGroup {
  label?: string
  sections: readonly Section[]
}

export const SECTION_GROUPS: readonly SectionGroup[] = [
  {
    sections: [
      { id: "home", label: "Overview", icon: LayoutDashboard },
      { id: "inbox", label: "Inbox", icon: Bell, count: 4, countLabel: "4 need you", countAgent: true },
    ],
  },
  {
    label: "Phones",
    sections: [
      { id: "devices", label: "Devices", icon: Smartphone, count: 3, countLabel: "3 devices" },
      { id: "apps", label: "Apps", icon: Box, count: 5, countLabel: "5 updates" },
      { id: "files", label: "Files", icon: Folder },
      { id: "network", label: "Internet", icon: Globe },
      { id: "backups", label: "Backups", icon: HardDriveDownload, count: 11, countLabel: "11 backups" },
    ],
  },
  {
    label: "People and messages",
    sections: [
      { id: "mail", label: "Mail", icon: Mail, count: 5, countLabel: "5 unread" },
      { id: "sip", label: "Numbers", icon: MessageSquare, count: 2, countLabel: "2 unread" },
      {
        id: "contacts",
        label: "Contacts and calls",
        icon: Phone,
        count: 2,
        countLabel: "2 missed calls",
        countAgent: true,
      },
      { id: "calendar", label: "Calendar", icon: CalendarDays, count: 4, countLabel: "4 left today" },
    ],
  },
  {
    label: "Your data",
    sections: [
      { id: "wallet", label: "Wallet", icon: CreditCard, count: 5, countLabel: "5 need action", countAgent: true },
      { id: "vault", label: "Stash", icon: KeyRound, count: 11, countLabel: "11 entries" },
      { id: "data", label: "Apps data", icon: Database },
      { id: "agentdata", label: "Agent data", icon: Box },
    ],
  },
  {
    label: "Agents",
    sections: [
      { id: "agent", label: "Agent", icon: Bot, live: true },
      { id: "tasks", label: "Tasks", icon: ListChecks, count: 5, countLabel: "5 on", live: true },
      { id: "skills", label: "Skills", icon: Code, count: 10, countLabel: "10 skills" },
      { id: "usage", label: "Usage", icon: Zap },
    ],
  },
  {
    label: "Popcan",
    sections: [
      { id: "settings", label: "Settings", icon: Settings },
      {
        id: "achievements",
        label: "Achievements",
        icon: Trophy,
        count: 6,
        countText: "6/12",
        countLabel: "6 of 12 earned",
      },
      { id: "news", label: "News", icon: Newspaper, count: 2, countLabel: "2 new" },
      { id: "hosting", label: "Hosting", icon: Server },
      { id: "support", label: "Support Popcan", icon: Heart },
    ],
  },
]

export const SECTIONS: readonly Section[] = SECTION_GROUPS.flatMap((g) => g.sections)

export function sectionOf(id: SectionId): Section {
  const found = SECTIONS.find((s) => s.id === id)
  if (!found) throw new Error(`unknown section ${id}`)
  return found
}
