# Components

What the redesigned kit has to show, taken from an inventory of Molo's web panel (`molo/web/src`, December 2026), and
the order it is built in. Molo's pages become one desktop-program window: a tinted sidebar (brand, device list,
Activity zone), a toolbar with tabs, a dark device stage, an inspector and a status bar, with a command palette and
context menus. Everything here is a dumb component: data and actions arrive as props.

Status: ✅ built, 🟡 next, ⬜ later.

## 1. Foundations

| Piece                                                   | Status | Notes                                                                           |
| ------------------------------------------------------- | ------ | ------------------------------------------------------------------------------- |
| Seven looks (`data-look`, `data-scheme`), contrast test | ✅     | Milk, Ink, Cola, Lime, Cherry, Tonic, Grape                                     |
| Tailwind theme: colours, radii, shadows, type scale     | ✅     | 13–14px desktop scale, `shadow-raise` follows `--lift`                          |
| Corners: superellipse controls, round groups            | ✅     | native `corner-shape`, hyperellipse fallback                                    |
| Fonts: Geist and Geist Mono                             | ✅     | fontsource, 400–600 / 400–500                                                   |
| Motion tokens, `MotionProvider`, `usePress`             | ✅     | tilt toward the press, sink, spring back; reduced motion                        |
| Motion primitives                                       | ✅     | Presence, Collapse, AutoHeight, Crossfade, Tick, Pop, Indicator, viewTransition |

## 2. Primitives

| Piece                                                    | Status | Used for in Molo                               |
| -------------------------------------------------------- | ------ | ---------------------------------------------- |
| Button, IconButton                                       | ✅     | every action; icon-only needs `label`          |
| Field (label, description, error), Input, Textarea       | ✅     | every form                                     |
| Switch, Checkbox, RadioGroup                             | ✅     | device settings, consent, tokens, app blocks   |
| SegmentedControl (sliding indicator)                     | ✅     | device mode, traffic mode, filters             |
| Tabs (toolbar tabs with indicator)                       | ✅     | device views, agent, inbox, settings           |
| Select                                                   | ✅     | idle timeout, system version, status, sort     |
| Tooltip, Kbd                                             | ✅     | icon buttons, shortcuts                        |
| Pill, Tag, StatusDot, CountBadge                         | ✅     | device state, levels, capabilities, unread     |
| Meter, Progress                                          | ✅     | storage, budgets, uploads, achievements        |
| Skeleton, Empty, LoadError, AsyncView (status as a prop) | ✅     | loading, empty and failed states on every page |
| DropdownMenu, ContextMenu, Popover                       | ✅     | card menus, launcher tiles, stage "More"       |
| Dialog, AlertDialog, InlineConfirm, Sheet (phones)       | ✅     | delete/restore confirms, ConfirmItsYou         |
| Toast (Radix, controlled)                                | ✅     | uninstall with undo, copy confirmations        |
| Slider, ScrollArea, Separator                            | ✅     | appearance, long lists                         |

## 3. Window shell

| Piece                                                                                             | Status |
| ------------------------------------------------------------------------------------------------- | ------ |
| AppWindow layout: sidebar, main, inspector, status bar                                            | ✅     |
| Splitter (drag and arrow keys, sizes as props)                                                    | ✅     |
| Sidebar: brand header, SourceList (groups, rows, dot, count, selection, keyboard), footer actions | ✅     |
| Toolbar: title block, tabs, search trigger, icon actions                                          | ✅     |
| Inspector: Group, KeyValueRow, SwitchRow, SegmentedRow                                            | ✅     |
| StatusBar                                                                                         | ✅     |
| CommandPalette (combobox, sections, shortcuts)                                                    | ✅     |
| Phone layout: list → detail push with back                                                        | ✅     |
| Appearance panel: look picker, glass toggle                                                       | ✅     |

Sections of the redesigned window, from the maintainer's brief of 2026-12-04 and drawn in the "Popcan screens"
canvas: Devices, Data (SQLite databases of installed apps), Calendar (merged from every device), Passwords and
variables, Backups, Inbox, Skills (a small TypeScript IDE with git), Tasks (scripts and AI agents on a schedule),
Agent (the built-in agent: chats, connections, settings), Achievements, Support. Where Molo's remaining sections go
is still open (`docs/QUESTIONS.md`).

## 3a. Section components (from the canvas)

| Piece                                                                                                     | Status |
| --------------------------------------------------------------------------------------------------------- | ------ |
| DatabaseStack (app with 1–3 files named, more collapsed), FileTabs, TableChips                            | ⬜     |
| DataGrid with typed cells (NULL, text, number, time, JSON, BLOB), keyboard cell selection, ValueViewer    | ⬜     |
| SchemaCards, SqlConsole (read-only copy)                                                                  | ⬜     |
| EventCard with elapsed/approach fill, PastDeck, WeekGrid with now line, MonthGrid, YearGrid, CalendarList | ⬜     |
| VaultRow, SecretValue (mask, reveal, copy), OtpCode with ring, ActorTag, ChangeHistory, BindingChips      | ⬜     |
| FileTree, EditorTabs, CodeView, BottomPanel (runs, output, problems), ArtifactList, GitPanel, CommitList  | ⬜     |
| TaskRow, KindPicker (script or AI agent), ScheduleEditor, RunStrip, RunTimeline                           | ⬜     |
| BackupStrip (30 days), BackupTable with inline confirm and restore progress, KPI tiles                    | ⬜     |
| NotificationRow, ReplyComposer, OptionPrompt, ApprovalCard, AnsweredBanner                                | ⬜     |
| ChatThread with ToolCall blocks, ChatComposer, BackendCard with device-code sign-in                       | ⬜     |
| AchievementCard (tiers, progress), LevelRing, SupportAmounts, SpendBreakdown, GoalMeter                   | ⬜     |

## 4. Activity zone (sidebar bottom)

| Piece                                                                                                            | Status |
| ---------------------------------------------------------------------------------------------------------------- | ------ |
| ActivityPanel: sticky header with summary (live, queued, scheduled)                                              | ✅     |
| LiveRunCard: glass, agent icon, device and skill, current app, step timeline with auto-scroll, step count, watch | ✅     |
| QueueRow, ScheduleRow                                                                                            | ✅     |
| UpdateCard (portal or device image), SupportBanner, both collapsible                                             | ✅     |
| LiveRunStack (collapsed "N more working" stack), ActivitySection (capped list of queue and schedule rows)        | ✅     |

## 5. Device

| Piece                                                                                                                                  | Status |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| DeviceStage: dark stage, frame, slot for the video element                                                                             | ✅     |
| Stage overlays: waking, asleep (Wake), sleeping, failed (Retry), connecting, reconnecting, live                                        | ✅     |
| Stage badges: "Agent · X is tapping", "You are in control", agent outline                                                              | ✅     |
| StageControls (glass dock): Back, Home, Recents, Sound, More (volume, power, rotate, keyboard mode, clipboard, screenshot, fullscreen) | ✅     |
| DeviceThumb (phone, tablet), DeviceStatePill (Asleep, Waking up, Online, Going to sleep, Failed)                                       | ✅     |
| AppIcon, LauncherGrid (sections, running task chips, tile menu), LauncherEditor                                                        | ✅     |
| Device inspector: mode, idle timeout, screen off, economy, control You/Agent, retry note                                               | ✅     |
| NewDeviceForm (name, mode, system version, economy)                                                                                    | ✅     |

Device tabs: Apps (install by drop with progress; launch, stop, uninstall), Snapshots (take with label, upload,
download, restore, delete, pinned), Traffic (mode, capture window, request list with filters, flow detail with
headers and bodies), Camera (test card, no picture, file), Location (later), Agent (QueueStrip with pause, resume,
take over, release, stop; live feed; app blocks).

## 6. Agents and work

| Piece                                                                                         | Status |
| --------------------------------------------------------------------------------------------- | ------ |
| TaskTimeline with expandable ToolCall (args, result)                                          | ⬜     |
| AgentStatusStrip (on/off, backend sign-in, container, queue, usage), Stop with confirm        | ⬜     |
| TaskRow and status pill; TaskDetail facts grid; HostList (allow)                              | ⬜     |
| AgentChat (messages, composer, device select, busy reasons)                                   | ⬜     |
| ApprovalCard (allow, deny, expiry), OwnerPromptCard (choose, confirm, input)                  | ⬜     |
| Tasks: list with filters, notes (pin, clear, restore), observations with DiffView, runs table | ⬜     |
| Skills: list and detail (source, capabilities, params, output with barcode, runs)             | ⬜     |
| ScheduleCard (fields, approve, pause, resume, delete)                                         | ⬜     |
| ActivityTable (time, agent, device, note, action)                                             | ⬜     |
| NotificationRow (sender and level pills, actions, mute)                                       | ⬜     |

## 7. Widgets and wallet

WidgetCard with blocks (text, stat, progress, tier, list, line/bar/spark chart, barcode or QR on paper, image,
button, row, divider, updated), WalletFace, DevicePicker, ActionForm. ⬜

## 8. Data display

| Piece                                                                                | Status |
| ------------------------------------------------------------------------------------ | ------ |
| DataTable (controlled sort, row selection, paging, narrow-screen card stacking)      | ✅     |
| KeyValueGrid                                                                         | ✅     |
| CodeBlock with copy and client tabs, CopyButton, CopyField (masked, reveal)          | ✅     |
| DiffView and the `diffLines` helper                                                  | ✅     |
| JsonViewer, HeadersViewer (sensitive headers hidden) for traffic                     | ✅     |
| DropZone with per-file progress, accept/size/count checks                            | ✅     |
| Request list with filters and flow detail (Traffic tab), built from the pieces above | ⬜     |

## 9. Settings, identity and auth

Settings layout with section nav; server facts; MCP endpoint and client setup; TokenList, NewToken (secret shown
once), CapabilityPicker (risky pills), DeviceScopePicker; AI providers (form, test, default, budgets, usage);
variables, secrets and logins (forms, live TOTP, CSV import, agent requests); push notifications; passkeys and
password; built-in agent settings (backend rows, sign-in flow with a user code). AuthLayout, sign-in (passkey and
password), setup and recover steps, OAuth consent, ConfirmItsYou, RecoveryPhrase grid, PublicId, integration
switches. ⬜

## 10. Brand and engagement

Popcan mark and wordmark (`@popcan/brand`), mascot poses, AchievementCard and the achievements page, the support page
(amounts, custom amount, status) and the support reminder. ⬜ until the brand is drawn.

## Build order

1. Foundations and Button (done).
2. Primitives and motion primitives (sections 1–2, done).
3. Window shell and the Activity zone (3–4, done), so the demo window can be assembled as a story.
4. Device stage chrome and launcher (5, done), with the stream as a slot.
5. Data display (8, done), then section components (3a), agents and work (6), widgets (7), settings and auth (9), brand (10).

Each step ends with stories for every state (default, variants, disabled, invalid, loading, empty, error, long text,
many and zero items, every look) and a green `make check`.
