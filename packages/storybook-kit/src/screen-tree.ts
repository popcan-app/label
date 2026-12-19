import type { CaptionLine, MirrorNode, MirrorWindow, TapTarget } from "@popcan/ui"

export const sampleScreenSize = { width: 1080, height: 2400 }

const message = (
  index: number,
  from: string,
  body: string,
  top: number,
  extra: Partial<MirrorNode> = {},
): MirrorNode => ({
  id: `msg-${index}`,
  role: "listitem",
  setSize: 48,
  posInSet: index,
  bounds: [40, top, 1040, top + 180],
  children: [
    {
      id: `msg-${index}-text`,
      role: "text",
      name: `${from}: ${body}`,
      bounds: [80, top + 20, 1000, top + 160],
      actions: ["longClick", "copy"],
      customActions: [
        { id: 1, label: "Reply" },
        { id: 2, label: "React" },
        { id: 3, label: "Forward" },
      ],
      ...extra,
    },
  ],
})

export const sampleChatScreen: readonly MirrorWindow[] = [
  {
    id: "w-chat",
    kind: "app",
    app: "Chatterly",
    title: "Mia Novak",
    nodes: [
      {
        id: "toolbar",
        role: "group",
        children: [
          { id: "back", role: "button", name: "Back", bounds: [0, 96, 144, 240] },
          { id: "title", role: "heading", name: "Mia Novak", level: 2, bounds: [160, 110, 700, 226] },
          { id: "call", role: "button", name: "Call", bounds: [760, 96, 904, 240] },
          { id: "video", role: "button", name: "Video call", origin: "guessed", bounds: [920, 96, 1064, 240] },
        ],
      },
      {
        id: "messages",
        role: "list",
        name: "Messages",
        actions: ["scrollBackward", "scrollForward"],
        bounds: [0, 260, 1080, 2040],
        children: [
          message(41, "Mia", "Are we still on for seven?", 300),
          message(42, "You", "Yes, at the corner café.", 500),
          message(43, "Mia", "Great. I will bring the book.", 700),
          {
            id: "msg-44",
            role: "listitem",
            setSize: 48,
            posInSet: 44,
            bounds: [40, 900, 1040, 1500],
            children: [
              { id: "msg-44-photo", role: "image", name: "Photo: a bookshop window", bounds: [80, 920, 1000, 1400] },
              { id: "msg-44-open", role: "button", name: "Open photo", bounds: [80, 1400, 500, 1480] },
            ],
          },
          message(45, "Mia", "See you there!", 1520),
        ],
      },
      {
        id: "composer",
        role: "textbox",
        name: "Message",
        placeholder: "Message",
        value: "",
        bounds: [40, 2080, 880, 2240],
      },
      {
        id: "send",
        role: "button",
        name: "Send",
        bounds: [900, 2080, 1040, 2240],
        actions: ["longClick"],
        customActions: [{ id: 7, label: "Schedule message" }],
      },
    ],
  },
]

export const sampleSettingsScreen: readonly MirrorWindow[] = [
  {
    id: "w-settings",
    kind: "app",
    app: "Settings",
    title: "Notifications",
    nodes: [
      {
        id: "tabs",
        role: "tablist",
        name: "Notification kinds",
        children: [
          { id: "tab-all", role: "tab", name: "All", selected: true, bounds: [40, 260, 520, 380] },
          { id: "tab-calls", role: "tab", name: "Calls", bounds: [560, 260, 1040, 380] },
        ],
      },
      {
        id: "pane-sound",
        role: "pane",
        name: "Sound",
        children: [
          { id: "dnd", role: "switch", name: "Do not disturb", checked: true, bounds: [40, 420, 1040, 560] },
          {
            id: "all-apps",
            role: "checkbox",
            name: "All apps may ring",
            checked: "mixed",
            state: "3 of 12 apps",
            bounds: [40, 580, 1040, 720],
          },
          {
            id: "volume",
            role: "slider",
            name: "Ring volume",
            range: { min: 0, max: 15, value: 9, step: 1, text: "60%" },
            bounds: [40, 740, 1040, 860],
          },
          {
            id: "advanced",
            role: "button",
            name: "Advanced",
            expanded: false,
            actions: ["expand"],
            bounds: [40, 880, 1040, 1000],
          },
        ],
      },
      {
        id: "pane-forward",
        role: "pane",
        name: "Forward to email",
        children: [
          {
            id: "email",
            role: "textbox",
            name: "Email",
            value: "mia@",
            required: true,
            invalid: true,
            error: "Type a whole email address, such as name@example.com",
            bounds: [40, 1060, 1040, 1200],
          },
          {
            id: "backup",
            role: "progressbar",
            name: "Sending the test message",
            range: { min: 0, max: 100, value: 40, text: "40%" },
            bounds: [40, 1240, 1040, 1280],
          },
          { id: "bell", role: "image", name: "Bell", bounds: [40, 1320, 160, 1440] },
          { id: "play", role: "button", name: "Play sound", origin: "synthetic", bounds: [200, 1320, 520, 1440] },
          { id: "unnamed", role: "button", bounds: [560, 1320, 680, 1440] },
          { id: "help", role: "link", name: "What do these mean?", bounds: [40, 1480, 700, 1560] },
          { id: "off", role: "button", name: "Reset all", disabled: true, bounds: [40, 1600, 400, 1720] },
        ],
      },
    ],
  },
]

export const sampleDialogScreen: readonly MirrorWindow[] = [
  ...sampleChatScreen,
  {
    id: "w-dialog",
    kind: "dialog",
    app: "Chatterly",
    title: "Delete this chat?",
    nodes: [
      {
        id: "dialog-text",
        role: "text",
        name: "Messages and photos in it are deleted from this phone.",
        bounds: [120, 1000, 960, 1160],
      },
      { id: "dialog-cancel", role: "button", name: "Cancel", bounds: [480, 1220, 700, 1340] },
      { id: "dialog-delete", role: "button", name: "Delete", bounds: [740, 1220, 960, 1340] },
    ],
  },
]

export const sampleTapTargets: readonly TapTarget[] = [
  { id: "back", name: "Back", bounds: [0, 96, 144, 240] },
  { id: "call", name: "Call", bounds: [760, 96, 904, 240] },
  { id: "video", name: "Video call", bounds: [920, 96, 1064, 240] },
  { id: "msg-44-open", name: "Open photo", bounds: [80, 1400, 500, 1480] },
  { id: "composer", name: "Message", bounds: [40, 2080, 880, 2240] },
  { id: "send", name: "Send", bounds: [900, 2080, 1040, 2240] },
]

export const sampleCaptions: readonly CaptionLine[] = [
  { id: "c1", source: "Chatterly call", time: "18:02", text: "Hi, can you hear me?" },
  { id: "c2", source: "Chatterly call", time: "18:02", text: "I'm at the café, the one by the corner." },
  { id: "c3", source: "Chatterly call", time: "18:03", text: "Take your time, I have a table by the window." },
]
