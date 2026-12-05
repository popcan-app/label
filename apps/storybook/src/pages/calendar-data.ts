import { dayStart, daysFromCivil, type CalendarEventDetail, type EventTone } from "@popcan/ui"

export interface Source {
  id: string
  name: string
  device: string
  deviceId: string
  tone: EventTone
}

export const zone = 60
const HOUR = 3_600_000
const MINUTE = 60_000
export const today = daysFromCivil(2026, 11, 4)

const at = (day: number, hour: number, minute = 0) => dayStart(today + day, zone) + hour * HOUR + minute * MINUTE

export const now = at(0, 14, 20)

export const sources: Source[] = [
  { id: "work", name: "Work", device: "Phone 6.1″", deviceId: "phone", tone: "primary" },
  { id: "home", name: "Home", device: "Daily", deviceId: "daily", tone: "ok" },
  { id: "deliveries", name: "Deliveries", device: "Daily", deviceId: "daily", tone: "warn" },
  { id: "fitness", name: "FitTrail", device: "Daily", deviceId: "daily", tone: "danger" },
  { id: "study", name: "Study", device: "Tablet 11″", deviceId: "tablet", tone: "agent" },
]

export const asleep = new Set(["tablet"])

const notes: Record<string, string> = {
  "Design review: device stage": "Bring the stage mockups.\nAsk about the tablet frame.",
  "Dinner at Café Example": "Table for four, booked under Mira.",
}

type Row = [number, number, number, number, number, string, string]

const rows: Row[] = [
  [-1, 9, 0, 10, 0, "work", "Sprint planning"],
  [-1, 18, 30, 19, 30, "fitness", "Evening run"],
  [-2, 12, 0, 13, 0, "home", "Lunch with Mira"],
  [0, 9, 30, 10, 0, "work", "Stand-up"],
  [0, 11, 0, 12, 0, "study", "Spanish lesson"],
  [0, 12, 30, 13, 15, "home", "Pick up dry cleaning"],
  [0, 13, 45, 15, 0, "work", "Design review: device stage"],
  [0, 14, 0, 14, 30, "fitness", "Stretching"],
  [0, 16, 0, 18, 0, "deliveries", "Parcel EX-2041 arrives"],
  [0, 19, 0, 21, 0, "home", "Dinner at Café Example"],
  [1, 8, 0, 8, 45, "fitness", "Morning swim"],
  [1, 10, 0, 11, 30, "work", "Customer call: Example Corp"],
  [1, 15, 0, 16, 0, "study", "Exam prep: chapter 7 and the very long title that never ends in one line"],
  [2, 10, 0, 13, 0, "home", "Farmers market"],
  [2, 17, 0, 18, 0, "deliveries", "Locker pickup"],
  [3, 11, 0, 12, 0, "home", "Call parents"],
  [-3, 9, 0, 17, 0, "work", "Offsite"],
  [5, 9, 0, 10, 0, "work", "Retro"],
  [8, 14, 0, 15, 0, "study", "Exam"],
  [12, 19, 0, 22, 0, "home", "Concert"],
  [-9, 10, 0, 11, 0, "work", "1:1"],
  [17, 0, 0, 23, 59, "home", "Holiday trip"],
  [20, 9, 0, 10, 0, "fitness", "Race day"],
]

export const sampleEvents: CalendarEventDetail[] = rows.map(([day, sh, sm, eh, em, key, title], index) => {
  const source = sources.find((s) => s.id === key) ?? sources[0]
  return {
    id: `e${index}`,
    title,
    start: at(day, sh, sm),
    end: at(day, eh, em),
    calendar: source?.name,
    source: source?.device,
    deviceId: source?.deviceId,
    tone: source?.tone,
    notes: notes[title],
  }
})
