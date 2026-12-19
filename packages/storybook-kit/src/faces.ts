import { sampleOwnColor, samplePhotoTones } from "@popcan/tokens/widget-samples"
import { sampleBars } from "./sample"
import { samplePng, sampleWidgetNow } from "./widgets"

const hour = 3_600_000

const widget = (id: string, title: string, face: object, blocks: object[] = []) => ({
  version: 1,
  id: `face-${id}`,
  title,
  size: "l",
  updatedAt: sampleWidgetNow,
  face,
  blocks,
})

const photo = (focus: number, more: object = {}) => ({
  kind: "photo",
  src: samplePng,
  alt: "Photo from this morning",
  focus: { x: 50, y: focus },
  blur: samplePng,
  ...samplePhotoTones,
  ...more,
})

const avenues = Array.from({ length: 9 }, (_, i) => ({
  width: i % 4 === 0 ? 3 : i % 2,
  line: [10.0 + i * 0.0012, 20.0, 10.0006 + i * 0.0012, 20.006, 10.0 + i * 0.0012, 20.012],
}))
const crossings = Array.from({ length: 9 }, (_, i) => ({
  width: i % 3 === 0 ? 2 : 0,
  line: [10.0, 20.0 + i * 0.0015, 10.0096, 20.0004 + i * 0.0015],
}))

/** Invented data in the shape of the approved catalogue, at least two widgets from every section. */
export const sampleFaces = {
  running: widget(
    "running",
    "Running now",
    {
      palette: "teal",
      label: "Step 3 of 5",
      title: "Comparing prices",
      buttons: [{ label: "Pause", icon: "pause", quiet: true, action: "pause" }],
    },
    [
      {
        type: "steps",
        items: [
          { label: "Open shops", icon: "globe" },
          { label: "Find the list", icon: "shopping-cart-simple" },
          { label: "Compare prices", icon: "chart-bar" },
          { label: "Pick one", icon: "tag" },
          { label: "Ask you", icon: "check-circle" },
        ],
        at: 2,
      },
    ],
  ),
  askAgent: widget(
    "ask-agent",
    "Ask Popcan",
    {
      palette: "lime",
      title: "What should I do?",
      detail: "Popcan answers here",
      s: { title: "Ask Popcan" },
    },
    [
      {
        type: "prompt",
        label: "Your question",
        placeholder: "Ask anything",
        button: "Send",
        to: "Popcan",
        action: "ask",
      },
    ],
  ),
  train: widget(
    "train",
    "Train ticket",
    {
      palette: "sky",
      label: "Coach 7",
      big: "Seat 42",
      detail: "Berlin, 16:04",
      picture: { kind: "figure", figure: "coaches", label: "Coach 7 of 8", value: 7, max: 8 },
      rows: [
        { title: "Leaves", value: "16:04" },
        { title: "Platform", value: "8, sector C" },
        { title: "Arrives", value: "20:17" },
      ],
    },
    [{ type: "reveal", label: "Ticket code", button: "Show code", shape: "code" }],
  ),
  coffee: widget("coffee", "Coffee card", {
    palette: "sand",
    label: "Corner Coffee",
    big: "2 to go",
    picture: { kind: "figure", figure: "dots", label: "8 of 10 cups", value: 8, max: 10 },
    rows: [
      { title: "Last cup", value: "Yesterday" },
      { title: "Free cups so far", value: "4" },
    ],
  }),
  storeCard: widget("store-card", "Store card", {
    layout: "code",
    palette: "white",
    label: "Nord Market",
    title: "Show at the till",
    code: { kind: "barcode", bars: sampleBars(61, 11), label: "Nord Market card", caption: "8 214 305 117" },
  }),
  locker: widget(
    "locker",
    "Parcel pickup",
    {
      palette: "yellow",
      label: "Until Friday",
      title: "Locker 24",
      picture: { kind: "figure", figure: "doors", label: "Door 13 of 20", value: 13, max: 20 },
      s: { show: "block" },
    },
    [{ type: "reveal", label: "Door code", button: "Show code", shape: "text" }],
  ),
  pickup: widget(
    "pickup",
    "Ticket",
    {
      palette: "berry",
      label: "Tonight, 19:30",
      title: "The Long Way Home",
      detail: "Row 4, seat 11",
      picture: { kind: "figure", figure: "seats", label: "Your seat", value: 46, max: 100 },
    },
    [{ type: "reveal", label: "Ticket code", button: "Show code", shape: "code" }],
  ),
  parcel: widget("parcel", "Parcel", {
    palette: "kraft",
    label: "Arrives",
    big: "Today",
    detail: "14:00 to 16:00",
    picture: { kind: "scene", scene: "box", stamp: "On the way" },
    rows: [
      { title: "Left the depot", value: "8:40", done: true },
      { title: "With the courier", value: "11:15", done: true },
      { title: "At your door", value: "14:20", done: false },
    ],
  }),
  ride: widget("ride", "Ride", {
    palette: "black",
    label: "White sedan, Marek",
    s: { label: "White sedan" },
    title: "Here in 4 min",
    picture: {
      kind: "map",
      source: "openstreetmap",
      label: "The car is three streets away",
      streets: [...avenues, ...crossings],
      parks: [[10.0012, 20.0035, 10.0032, 20.0035, 10.0032, 20.006, 10.0012, 20.006]],
      route: [10.0012, 20.0015, 10.0015, 20.0045, 10.0048, 20.0047, 10.0051, 20.0077, 10.0075, 20.0078],
      done: 0.4,
      here: "car-profile",
      end: "map-pin",
    },
    rows: [{ title: "Pickup", value: "Mill Street 8" }],
    buttons: [{ label: "Call Marek", short: "Call", icon: "phone", action: "call" }],
  }),
  ridePhoto: widget("ride-photo", "Ride with a photo", {
    palette: "black",
    label: "It is here",
    title: "KX 520",
    detail: "White sedan",
    picture: photo(64, { chip: "2 min ago" }),
    rows: [{ title: "Pickup", value: "Mill Street 8" }],
  }),
  flight: widget("flight", "Flight", {
    palette: "blue",
    label: "Boards at 12:35",
    big: "Gate C12",
    detail: "Was B59",
    picture: { kind: "figure", figure: "flight", label: "A third of the way", value: 34, labels: ["SFO", "JFK"] },
    rows: [
      { title: "Seat", value: "14A" },
      { title: "Lands", value: "20:17" },
    ],
    buttons: [{ label: "Boarding pass", short: "Pass", icon: "qr-code", action: "pass" }],
  }),
  agenda: widget("agenda", "Next event", {
    palette: "lavender",
    layout: "split",
    label: "In 25 min",
    title: "Design review",
    detail: "Room 4",
    rowsTitle: "Later today",
    rows: [
      { title: "Lunch with Anna", short: "Lunch", tag: "13:00", detail: "Mill Street 8" },
      { title: "Dentist", tag: "16:30", strong: true, detail: "Bring the card" },
      { title: "Call home", tag: "20:00" },
    ],
    buttons: [{ label: "Join", icon: "video-camera", action: "join" }],
    s: { show: "buttons" },
  }),
  day: widget("day", "My day", {
    palette: "paper",
    label: "Free from 15:30",
    big: "3 calls",
    picture: {
      kind: "figure",
      figure: "day",
      label: "Three calls between 9 and 15",
      spans: [
        { from: 9, to: 10 },
        { from: 11, to: 12.5, tone: "pill" },
        { from: 14, to: 15.5 },
      ],
      value: 13,
      labels: ["8", "15", "22"],
    },
    rows: [
      { title: "Stand-up", value: "9:00", done: true },
      { title: "Design review", value: "11:00" },
    ],
  }),
  shopping: widget(
    "shopping",
    "Shopping list",
    {
      palette: "mint",
      label: "Tonight",
      title: "Shopping list",
      s: { title: "To buy" },
    },
    [
      {
        type: "check",
        items: ["Milk", "Bread", "Eggs", "Apples", "Olive oil", "Coffee", "Rice"].map((title, i) => ({
          id: `i${i}`,
          title,
          done: i < 2,
        })),
        action: "tick",
      },
    ],
  ),
  spent: widget("spent", "Left this week", {
    palette: "green",
    label: "Left this week",
    big: "$84",
    detail: "of $200",
    picture: { kind: "figure", figure: "dots", label: "8 of 20 left", value: 8, max: 20 },
    rows: [
      { title: "Food", value: "$62", progress: 0.62 },
      { title: "Transport", value: "$31", progress: 0.4 },
      { title: "Fun", value: "$23", progress: 0.9, strong: true },
    ],
    buttons: [
      {
        label: "Add a cost",
        short: "Add",
        icon: "plus",
        action: "add",
        fields: [{ kind: "number", name: "sum", label: "How much" }],
      },
    ],
  }),
  bill: widget(
    "bill",
    "Split the bill",
    {
      palette: "plum",
      label: "Dinner on Friday",
      big: "$96",
    },
    [
      {
        type: "split",
        label: "Who paid back",
        parts: [
          { id: "anna", label: "Anna", value: 32, text: "$32", done: true },
          { id: "marek", label: "Marek", value: 40, text: "$40" },
          { id: "you", label: "You", value: 24, text: "$24", done: true },
        ],
      },
    ],
  ),
  budget: widget("budget", "Where the money went", {
    palette: "rust",
    label: "December so far",
    big: "$1,284",
    picture: {
      kind: "figure",
      figure: "mosaic",
      label: "Rent is the largest part",
      parts: [
        { label: "Rent", value: 720, text: "$720" },
        { label: "Food", value: 310, text: "$310" },
        { label: "Transport", value: 154, text: "$154" },
        { label: "Fun", value: 100, text: "$100" },
      ],
    },
    rows: [{ title: "Last month", value: "$1,310" }],
  }),
  rate: widget("rate", "Exchange rate", {
    palette: "night",
    label: "1 euro",
    big: "1.084",
    detail: "Up since Monday",
    picture: {
      kind: "figure",
      figure: "curve",
      label: "The rate this week",
      values: [1.07, 1.072, 1.069, 1.075, 1.08, 1.084],
      target: 1.08,
    },
  }),
  water: widget(
    "water",
    "Water",
    {
      palette: "sky",
      label: "Water today",
      title: "Two more to go",
      picture: { kind: "figure", figure: "pills", label: "4 of 6 glasses", value: 4, max: 6 },
      m: { show: "block" },
    },
    [{ type: "counter", label: "Glasses", value: 4, goal: 6, action: "drink" }],
  ),
  sleep: widget("sleep", "Sleep", {
    palette: "night",
    label: "Last night",
    big: "7 h 20 m",
    picture: {
      kind: "figure",
      figure: "bars",
      label: "Sleep in the last seven nights",
      values: [6.5, 7, 5.8, 8.1, 7.4, 6.9, 7.3],
      marks: [6],
      labels: ["T", "F", "S", "S", "M", "T", "W"],
    },
    rows: [
      { title: "Fell asleep", value: "23:40" },
      { title: "Woke up", value: "7:00" },
    ],
  }),
  habits: widget(
    "habits",
    "Habits",
    {
      palette: "peach",
      label: "This week",
      title: "Reading holds on",
    },
    [
      {
        type: "heatmap",
        label: "Habits this week",
        grid: [
          [4, 4, 0, 3, 4, 0, 0],
          [0, 2, 2, 0, 4, 1, 0],
          [4, 0, 4, 4, 0, 0, 3],
        ],
        rows: ["Reading", "Running", "Stretching"],
        columns: ["M", "T", "W", "T", "F", "S", "S"],
      },
    ],
  ),
  pills: widget("pills", "Pills", {
    palette: "white",
    label: "At 20:00",
    title: "Evening pills",
    detail: "One white, one blue",
    picture: { kind: "art", art: "pills", ground: true },
    buttons: [{ label: "I took them", short: "Took", icon: "check", action: "took" }],
  }),
  washer: widget(
    "washer",
    "Washing machine",
    {
      palette: "ice",
      label: "Cotton, 40",
      picture: { kind: "art", art: "washer" },
      title: "Washing",
      s: { show: "block" },
    },
    [{ type: "timer", label: "Time left", ends: sampleWidgetNow + 0.7 * hour, total: 5400, done: "Done" }],
  ),
  switches: widget("switches", "Home switches", {
    palette: "black",
    layout: "tiles",
    title: "Home",
    rows: [
      { title: "Good night", icon: "moon", strong: true, action: "night", detail: "All lights off" },
      { title: "Kitchen light", short: "Kitchen", icon: "lightbulb", action: "kitchen", detail: "On" },
      { title: "Heating", icon: "thermometer", action: "heat", detail: "21 degrees" },
      { title: "Front door", short: "Door", icon: "lock-simple", action: "door", detail: "Locked" },
    ],
  }),
  camera: widget("camera", "Doorstep", {
    palette: "paper",
    label: "14:02",
    title: "Someone left a box",
    picture: { kind: "images", images: [{ src: samplePng, alt: "The doorstep with a box", tag: "Live" }] },
    rows: [{ title: "Last ring", value: "13:58" }],
    buttons: [{ label: "Talk", icon: "microphone", action: "talk" }],
  }),
  news: widget(
    "news",
    "Morning digest",
    {
      palette: "snow",
      label: "Today",
      title: "Four things to read",
      s: { title: "To read" },
    },
    [
      {
        type: "scroll",
        label: "Stories",
        items: [
          "The bridge opens on Monday",
          "Library hours change",
          "New tram line agreed",
          "Market moves to the square",
          "Snow expected at night",
        ].map((title, i) => ({ id: `s${i}`, title, detail: `${i + 2} min`, action: "open" })),
      },
    ],
  ),
  inbox: widget("inbox", "Letters that wait", {
    palette: "rose",
    layout: "side",
    label: "Waiting for you",
    big: "3",
    title: "letters need an answer",
    rowsTitle: "From",
    rows: [
      { title: "Anna", initials: "AN", detail: "Can we move lunch?", action: "open" },
      { title: "Marek", initials: "MK", detail: "The keys", action: "open" },
      { title: "The landlord", short: "Landlord", initials: "LL", detail: "Meter reading", action: "open" },
    ],
    s: { show: "picture" },
    picture: { kind: "icon", icon: "envelope-simple", tone: "mid" },
  }),
  question: widget(
    "question",
    "Waiting for you",
    {
      palette: "yellow",
      label: "Popcan asks",
      title: "Which seat is better?",
      s: { title: "Which seat?" },
    },
    [
      {
        type: "choice",
        label: "Which seat is better?",
        options: [
          { id: "window", label: "Window" },
          { id: "aisle", label: "Aisle" },
        ],
        action: "seat",
      },
    ],
  ),
  weather: widget("weather", "Weather", {
    palette: "rain",
    label: "Rain until 18:00",
    big: "8°",
    picture: { kind: "scene", scene: "rain" },
    rows: [
      { title: "Evening", value: "6°", icon: "cloud-rain" },
      { title: "Tomorrow", value: "11°", icon: "sun" },
    ],
  }),
  forecast: widget("forecast", "Next days", {
    palette: "sunny",
    label: "Best on Friday",
    big: "14°",
    picture: {
      kind: "figure",
      figure: "range",
      label: "Temperatures for four days",
      ranges: [
        { label: "Wed", low: 4, high: 9 },
        { label: "Thu", low: 6, high: 12 },
        { label: "Fri", low: 8, high: 14 },
        { label: "Sat", low: 5, high: 10 },
      ],
    },
  }),
  tide: widget("tide", "Tide", {
    palette: "sea",
    label: "Low tide",
    big: "16:40",
    picture: { kind: "figure", figure: "tide", label: "Falling now", value: 62 },
  }),
  moon: widget("moon", "Moon", {
    palette: "night",
    label: "Full on Friday",
    title: "Almost full",
    picture: { kind: "figure", figure: "moon", label: "Waxing, almost full", value: 0.42, max: 1 },
  }),
  dog: widget("dog", "Hungry dog", {
    palette: "teal",
    label: "Last fed 7:10",
    title: "Rex is hungry",
    picture: { kind: "art", art: "dog-hungry" },
    buttons: [{ label: "I fed him", short: "Fed", icon: "bowl-food", action: "fed" }],
    s: { show: "picture" },
  }),
  word: widget("word", "Word of the day", {
    palette: "lavender",
    label: "Word of the day",
    big: "Kindling",
    detail: "Small dry wood that starts a fire",
    note: "From your reading list",
  }),
  scores: widget("scores", "Game night", {
    color: sampleOwnColor,
    label: "After four rounds",
    title: "Marek leads by six",
    picture: {
      kind: "figure",
      figure: "ring",
      label: "Round 4 of 6",
      value: 4,
      max: 6,
      text: "4 / 6",
      caption: "rounds",
    },
    rows: [
      { title: "Marek", value: "41", strong: true },
      { title: "Anna", value: "35" },
      { title: "You", value: "29" },
    ],
  }),
  scanned: widget("scanned", "Documents", {
    palette: "paper",
    label: "Scanned",
    big: "12",
    detail: "Last one on Monday",
    picture: { kind: "icon", icon: "ms:document_scanner" },
    buttons: [{ label: "Scan", icon: "ms:photo_camera", action: "scan" }],
    s: { show: "picture" },
  }),
  plant: widget("plant", "Basil", {
    palette: "lime",
    label: "Water in 2 days",
    title: "Basil is fine",
    picture: {
      kind: "draw",
      label: "A basil plant in a pot",
      shapes: [
        { d: "M128 168V92", stroke: "ink", width: 10 },
        { d: "M128 128C92 128 68 104 68 68c36 0 60 24 60 60Z", fill: "accent" },
        { d: "M128 108c0-36 24-60 60-60 0 36-24 60-60 60Z", fill: "accent" },
        { d: "M72 168h112l-14 64H86Z", fill: "mid" },
      ],
    },
  }),
} as const

export type SampleFaceName = keyof typeof sampleFaces
