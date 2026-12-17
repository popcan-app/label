import { sampleAppPaints, sampleSheet } from "@popcan/tokens/widget-samples"
import type { AppHistoryEntry, AppSkill, AppState, RunStep, Screenshot, StoreReview } from "@popcan/ui"

export type SampleAppId = keyof typeof sampleAppPaints

export interface SampleApp {
  id: SampleAppId
  name: string
  paint: string
  state: AppState
  line: string
  maker: string
  version: string
  size: string
  source: "google-play" | "f-droid" | "file"
  unread?: number
  update?: { version: string; size: string; notes: readonly string[] }
}

const app = (id: SampleAppId, rest: Omit<SampleApp, "id" | "paint">): SampleApp => ({
  id,
  paint: sampleAppPaints[id],
  ...rest,
})

export const sampleApps: readonly SampleApp[] = [
  app("northbank", {
    name: "Northbank",
    state: "needs-you",
    line: "Confirm a payment of €42.10",
    maker: "Northbank",
    version: "9.4.1",
    size: "212 MB",
    source: "google-play",
  }),
  app("greenleaf", {
    name: "Greenleaf",
    state: "agent",
    line: "Adding oat milk to the basket",
    maker: "Greenleaf Market",
    version: "24.12.0",
    size: "148 MB",
    source: "google-play",
    update: {
      version: "24.13.0",
      size: "31 MB",
      notes: ["Pick a delivery hour before you fill the basket", "Small fixes"],
    },
  }),
  app("parcelo", {
    name: "Parcelo",
    state: "agent",
    line: "Checking when the parcel comes",
    maker: "Parcelo Post",
    version: "5.2.3",
    size: "86 MB",
    source: "google-play",
  }),
  app("fjord", {
    name: "Fjord Air",
    state: "next",
    line: "Check-in starts in about 2 min",
    maker: "Fjord Air",
    version: "7.0.8",
    size: "97 MB",
    source: "google-play",
  }),
  app("chatter", {
    name: "Chatter",
    state: "ready",
    line: "2 new messages",
    unread: 2,
    maker: "Chatter",
    version: "2.31",
    size: "164 MB",
    source: "google-play",
    update: {
      version: "2.32",
      size: "38 MB",
      notes: ["Search inside one chat", "Voice messages keep playing when you leave the chat"],
    },
  }),
  app("attic", {
    name: "Attic",
    state: "ready",
    line: "The arc lamp dropped to €45",
    unread: 1,
    maker: "Attic Second-hand",
    version: "18.3",
    size: "121 MB",
    source: "google-play",
    update: {
      version: "18.4",
      size: "26 MB",
      notes: [
        "Saved searches tell you when a price drops",
        "Photos open twice as fast",
        "Fixes a crash when you change the city",
      ],
    },
  }),
  app("loop", {
    name: "Loop",
    state: "ready",
    line: "Nothing new",
    maker: "Loop Music",
    version: "11.2",
    size: "203 MB",
    source: "google-play",
  }),
  app("notes", {
    name: "Notes",
    state: "ready",
    line: "Nothing new",
    maker: "Example Labs",
    version: "3.3",
    size: "18 MB",
    source: "f-droid",
    update: { version: "3.4", size: "6 MB", notes: ["Sort notes by colour", "New translations"] },
  }),
  app("shiftly", {
    name: "Shiftly",
    state: "ready",
    line: "Nothing new",
    maker: "Example Works",
    version: "1.4",
    size: "34 MB",
    source: "file",
  }),
  app("cabby", {
    name: "Cabby",
    state: "off",
    line: "Turned off",
    maker: "Cabby",
    version: "6.15",
    size: "139 MB",
    source: "google-play",
  }),
]

export function sampleApp(id: SampleAppId): SampleApp {
  const found = sampleApps.find((item) => item.id === id)
  if (!found) throw new Error(`no sample app ${id}`)
  return found
}

export const sampleTaskSteps: readonly RunStep[] = [
  { id: "1", label: "Open last week's list", status: "done" },
  { id: "2", label: "Check what is at home", status: "done" },
  { id: "3", label: "Add 6 items to the basket", detail: "4 of 6 added", status: "current" },
  { id: "4", label: "Choose delivery for tonight", status: "pending" },
  { id: "5", label: "Ask you before paying", status: "pending" },
]

export const sampleAppSkills: readonly AppSkill[] = [
  { id: "watch", label: "Watch a search", description: "Every hour, tells you about new offers" },
  { id: "ask", label: "Ask the seller", description: "Sends one message" },
  { id: "post", label: "Post an item", description: "Makes a draft from your photos" },
]

export const sampleAppHistory: readonly AppHistoryEntry[] = [
  { id: "1", day: "Today", time: "9:42", actor: "agent", title: "Added oat milk, 2 pieces" },
  { id: "2", day: "Today", time: "9:41", actor: "agent", title: "Added avocado and strawberries" },
  { id: "3", day: "Today", time: "9:30", actor: "agent", title: "Opened the app for Weekly groceries" },
  { id: "4", day: "Today", time: "9:12", actor: "app", title: "Sent a notification", detail: "Your order is packed" },
  { id: "5", day: "Yesterday", time: "18:20", actor: "you", title: "Used the app for 4 minutes" },
  {
    id: "6",
    day: "Thursday, 10 December",
    time: "8:05",
    actor: "agent",
    title: "Ordered for €38.60",
    detail: "You approved the payment",
  },
]

export const sampleReviews: readonly StoreReview[] = [
  {
    id: "1",
    author: "Ines K.",
    rating: 5,
    date: "2 Dec",
    text: "The minute-by-minute rain line is right more often than not. I plan my bike ride with it.",
  },
  {
    id: "2",
    author: "Theo",
    rating: 3,
    date: "28 Nov",
    text: "Good forecast, but the widget sometimes shows yesterday.",
    reply: { author: "Example Skies", text: "Fixed in 6.2, thank you for telling us." },
  },
]

export const sampleStoreText = `Weatherly shows the next hours first: when the rain starts, how strong it gets and when it stops.

Add the places you care about and switch between them with a swipe. Each one keeps its own alerts.

The week view has:
- wind, sunrise and sunset
- a short line in plain words about what to wear
- the chance of rain for every day

Works without an account. With Weatherly Plus you also get a two-week forecast and more map layers.`

function picture(paint: string, seed: number, wide: boolean): string {
  const [w, h] = wide ? [640, 360] : [270, 560]
  const rows = [0, 1, 2, 3].map((row) => {
    const width = w * (0.45 + ((seed * 7 + row * 3) % 5) / 12)
    return `<rect x="24" y="${h * 0.5 + row * h * 0.1}" width="${width}" height="${h * 0.04}" rx="6" fill="${sampleSheet.line}"/>`
  })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${paint}"/><rect x="12" y="${h * 0.3}" width="${w - 24}" height="${h}" rx="18" fill="${sampleSheet.paper}"/><circle cx="${w / 2}" cy="${h * 0.16}" r="${h * 0.07}" fill="${sampleSheet.paper}"/><rect x="24" y="${h * 0.36}" width="${w * 0.5}" height="${h * 0.06}" rx="8" fill="${sampleSheet.ink}"/>${rows.join("")}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export function sampleShots(count: number, wide = false): Screenshot[] {
  const paints = Object.values(sampleAppPaints)
  return Array.from({ length: count }, (_, index) => ({
    id: `shot-${index}`,
    src: picture(paints[(index * 4 + 3) % paints.length] ?? sampleSheet.line, index, wide),
    alt: ["Rain in the next two hours", "The week at a glance", "What to wear today"][index % 3],
    width: wide ? 640 : 270,
    height: wide ? 360 : 560,
  }))
}

export function SampleScreen({ paint, title, rows = 6 }: { paint: string; title: string; rows?: number }) {
  return (
    <div className="flex size-full min-h-80 min-w-0 flex-col bg-paper text-paper-foreground" style={{ fontSize: 13 }}>
      <div className="flex min-w-0 items-center gap-2 px-4 pt-6 pb-3 font-semibold" style={{ background: paint }}>
        <span className="min-w-0 truncate rounded-full bg-paper px-2.5 py-0.5">{title}</span>
      </div>
      <div className="grid min-w-0 content-start gap-3 p-4">
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="flex min-w-0 items-center gap-3">
            <span className="size-9 shrink-0 rounded-lg" style={{ background: paint, opacity: 0.35 + (row % 3) / 5 }} />
            <span className="grid flex-1 gap-1.5">
              <span className="h-2.5 w-2/3 rounded-full bg-paper-foreground/75" />
              <span className="h-2 w-1/2 rounded-full bg-paper-foreground/25" />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
