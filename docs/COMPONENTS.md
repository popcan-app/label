# Components

What the redesigned kit has to show, taken from an inventory of the earlier Popcan web panel (December 2026), and
the order it is built in. Its pages become one desktop-program window: a tinted sidebar (brand, device list,
Activity zone), a toolbar with tabs, a dark device stage, an inspector and a status bar, with a command palette and
context menus. Everything here is a dumb component: data and actions arrive as props.

Status: ✅ built, 🟡 next, ⬜ later.

## 1. Foundations

| Piece                                                   | Status | Notes                                                                           |
| ------------------------------------------------------- | ------ | ------------------------------------------------------------------------------- |
| Eight looks (`data-look`, `data-scheme`), contrast test | ✅     | Milk, Ink, Cola, Lime, Cherry, Tonic, Grape, Contrast; non-text pairs at 3:1    |
| Tailwind theme: colours, radii, shadows, type scale     | ✅     | 13–14px desktop scale, `shadow-raise` follows `--lift`                          |
| Corners: superellipse controls, round groups            | ✅     | native `corner-shape`, hyperellipse fallback                                    |
| Fonts: Geist and Geist Mono                             | ✅     | fontsource, 400–600 / 400–500                                                   |
| Motion tokens, `MotionProvider`, `usePress`             | ✅     | tilt toward the press, sink, spring back; reduced motion                        |
| Motion primitives                                       | ✅     | Presence, Collapse, AutoHeight, Crossfade, Tick, Pop, Indicator, viewTransition |
| Density, contrast and transparency preferences          | ✅     | `data-density`, `data-contrast`, `data-transparency`, `applyAppearance`         |
| Forced colours                                          | ✅     | focus, borders, selection and checked controls in system colours                |

## 2. Primitives

| Piece                                                    | Status | Used for                                       |
| -------------------------------------------------------- | ------ | ---------------------------------------------- |
| Button (flat and danger-ghost row actions), IconButton   | ✅     | every action; icon-only needs `label`          |
| Button `neutral`, filled with the text colour            | ✅     | the main action of a quiet page                |
| Field (label, description, error), Input, Textarea       | ✅     | every form                                     |
| Switch, Checkbox, RadioGroup (default, row, card)        | ✅     | device settings, consent, tokens, app blocks   |
| SegmentedControl (sliding indicator)                     | ✅     | device mode, traffic mode, filters             |
| Tabs (toolbar tabs with indicator)                       | ✅     | device views, agent, inbox, settings           |
| Select (field trigger, tone pill trigger)                | ✅     | idle timeout, system version, status, sort     |
| Tooltip, Kbd                                             | ✅     | icon buttons, shortcuts                        |
| Pill, Tag, StatusDot, CountBadge                         | ✅     | device state, levels, capabilities, unread     |
| Meter, Progress                                          | ✅     | storage, budgets, uploads, achievements        |
| Skeleton, Empty, LoadError, AsyncView (status as a prop) | ✅     | loading, empty and failed states on every page |
| DropdownMenu, ContextMenu, Popover                       | ✅     | card menus, launcher tiles, stage "More"       |
| Dialog, AlertDialog, InlineConfirm, Sheet (phones)       | ✅     | delete/restore confirms, ConfirmItsYou         |
| Toast (Radix, controlled, `persistent`)                  | ✅     | uninstall with undo, copy confirmations        |
| LiveAnnouncer, `useAnnouncer`, Announce                  | ✅     | polite and assertive announcements, deduped    |
| Slider, ScrollArea, Separator                            | ✅     | appearance, long lists                         |

## 3. Window shell

| Piece                                                                                                                                              | Status |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| AppWindow layout: skip link, sidebar, main, inspector, status bar; panels fold behind toggles in a narrow window                                   | ✅     |
| Splitter (drag, arrow keys, Home/End, Enter or double click resets, sizes as props)                                                                | ✅     |
| Sidebar: brand header, SourceList (groups, rows in three sizes, toned icon tiles, dot, pill and plain counts, selection, keyboard), footer actions | ✅     |
| Toolbar: title block, tabs, search trigger, icon actions                                                                                           | ✅     |
| Inspector: Group, KeyValueRow, SwitchRow, SegmentedRow                                                                                             | ✅     |
| StatusBar                                                                                                                                          | ✅     |
| CommandPalette (combobox, sections, shortcuts)                                                                                                     | ✅     |
| Phone layout: list → detail push with back                                                                                                         | ✅     |
| Appearance panel: look picker, glass toggle                                                                                                        | ✅     |

The quiet shell (`components/shell`), one sidebar and one content area. It is what new pages use; the toolbar, the
status bar and the Activity zone stay until the panel has moved.

| Piece                                                                                                                                                                       | Status |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `AppShell`: skip link, sidebar (264px, 220 to 380), one main region, inspector, live place for a banner; below 48rem a 48px bar and a sidebar that slides in from the start | ✅     |
| `Sidebar` `variant="quiet"`; `SidebarTop` (mark, search, bell, mode switch), `ShellBar`, `InboxButton` with a count                                                         | ✅     |
| `ModeSwitch`: everyday or Develop, two icons in a named radio group                                                                                                         | ✅     |
| `SectionRow` (count, status dot; `SourceListItem` `size="nav"`), `SectionGroup` with More: every section with a pin toggle                                                  | ✅     |
| `TaskGroup` ("+", View all, empty) and `TaskLink` (live, waiting, failed, done; `detailed` shows the state as text)                                                         | ✅     |
| `AccountMenu`: name, server, menu with notes, a slot for one action                                                                                                         | ✅     |
| `PageHeader`: one line of 52px with title, back, status text, tabs and actions; what does not fit folds into menus (`fitHeader`)                                            | ✅     |
| `ConnectionBanner`: the server cannot be reached, with a retry                                                                                                              | ✅     |

### Pieces of the drawn screens

What the screens approved on 2026-12-25 share. A piece that one page alone draws stays with that page.

| Piece                                                                                                                                               | Status |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `SplitFrame`: setup and sign-in, the question at the start and the stage at the end (above it below 64rem), `step` moves the focus to the new title | ✅     |
| `SettingsMap`: groups with a search and one page; below 48rem the list with values (`list`) or the page                                             | ✅     |
| `SettingsGroup` `look="plain"` with `description`: lines between the rows, no box; takes `SettingsRow` and `LinkRow as="div"`                       | ✅     |
| `WaitingRow`: the question of a task above `ChatComposer`, with its answers                                                                         | ✅     |
| `NeedsYouRow` `note` (always read in full) and `onOpen` (the title opens the request)                                                               | ✅     |
| `CallCard` (in the corner with `floating`), `CallHead`, `CallFace` with its ring, `CallSound`, `CallToggle`, `CallActions`, `CallAction`            | ✅     |
| `TalkTimeline`: messages and calls by day, sending and failed messages, a code to copy, `renderCall` for a recording and its text                   | ✅     |
| `CopyField` `wrap`: the whole value on as many lines as it takes                                                                                    | ✅     |
| `ConsentBlock` (text, a box to tick, the action) and `ConsentCheck` (the box alone)                                                                 | ✅     |
| `PublishWarning` with every right of a page, and `RightsList`                                                                                       | ✅     |
| `ChatComposer` `variant="line"`: one line for narrow panels                                                                                         | ✅     |
| `FilePreview` `rows="plain"` and `hideHeader`, `KeyValueList` `look="plain"`                                                                        | ✅     |

One rule for narrow screens, in `base.css` of the tokens: below 48rem the buttons, one-line fields, tabs, list
rows and menu items named there are at least 44px high. A small control of one piece (breadcrumbs, the chips of a table,
the tabs of an editor) is not in the list. A page adds no `max-md:min-h-11` of its own. `SegmentedControl` with more than three
items becomes a list button there (`fold="never"` keeps the row). `AppShell` without `bar` shows one top line, that of
`PageHeader`, which takes the menu button and, on top pages, `inbox`; a page may put its `PageHeader` into `header`
through a portal, and every page then needs one. `children` that do not fit beside the title go to a second line.

Sections of the redesigned window, from the maintainer's brief of 2026-12-04 and drawn in the "Popcan screens"
canvas: Data (SQLite databases of installed apps), Calendar (merged from every device), Passwords and
variables, Backups, Inbox, Skills (a small TypeScript IDE with git), Tasks (scripts and AI agents on a schedule),
Agent (the built-in agent: chats, connections, settings), Achievements, Support. Where the earlier panel's remaining
sections go is still open (`docs/QUESTIONS.md`).

## 3a. Section components (from the canvas)

| Piece                                                                                                                            | Status |
| -------------------------------------------------------------------------------------------------------------------------------- | ------ |
| DatabaseStack (app with 1–3 files named, more collapsed), FileTabs, TableChips                                                   | ✅     |
| DataGrid with typed cells (NULL, text, number, time, JSON, BLOB), keyboard cell selection, ValueViewer                           | ✅     |
| SchemaCards, SqlConsole (read-only copy)                                                                                         | ✅     |
| EventCard with elapsed/approach fill, PastDeck, WeekGrid with now line, MonthGrid, YearGrid, CalendarList                        | ✅     |
| VaultRow, SecretValue (mask, reveal, copy), OtpCode with ring, ActorTag, ChangeHistory, BindingChips                             | ✅     |
| FileTree, EditorTabs, CodeView, BottomPanel (runs, output, problems), ArtifactList, GitPanel, CommitList                         | ✅     |
| TaskRow, KindPicker (script or AI agent), ScheduleEditor, RunStrip, RunTimeline                                                  | ✅     |
| BackupStrip (30 days), BackupDeviceRow, BackupTable with inline confirm and restore progress, KPI tiles                          | ✅     |
| NotificationRow, ReplyComposer, OptionPrompt, ApprovalCard, AnsweredBanner                                                       | ✅     |
| ChatThread with ToolCall blocks, ChatComposer, BackendCard with device-code sign-in                                              | ✅     |
| AchievementCard (tiers, progress), LevelRing, SupportAmounts, SpendBreakdown, GoalMeter                                          | ✅     |
| AchievementCan (earned, locked, secret around a `can` slot); `<Can>` in `@popcan/can`                                            | ✅     |
| DatabaseStackGrid; data-browser helpers (SQLite affinity, cell views, bounded JSON, hex dump, grid keys)                         | ✅     |
| Calendar helpers: zone-aware date math, `layoutDay` lanes, day buckets, paging                                                   | ✅     |
| VaultKindIcon; vault helpers (`otpCountdown`, `splitOtp`, `maskText`, `clipText`)                                                | ✅     |
| OutputLog, ProblemList, RunList with RunResultPill, GitStatusMark, SkillList, SkillDetail                                        | ✅     |
| BackupLegend, Sparkline (to merge into WidgetChart's spark; new code uses WidgetChart)                                           | ✅     |
| OwnerPromptCard, inbox helpers (`countdown`, `formatClock`, `displayText`)                                                       | ✅     |
| ScheduleEditor interval window (between two times on chosen days) and "on event" kind                                            | ✅     |
| Callout, NeedsYouCard and NeedsYouItem, MoreMenu, SectionHeading, SettingsSelect, `RadioGroupItem` `end`                         | ✅     |
| NeedsYouStrip, NeedsYouRow, NeedsYouAction: hairline rows answered in place                                                      | ✅     |
| PersonaView, CardView, EntryTypePicker, RiskAcceptDialog (vault); the `note` vault kind                                          | ✅     |
| CalendarSourceToggles, EventDetail and EventDetailDialog (Open on device, disabled with a reason)                                | ✅     |
| DataDropTarget, DataGrid column resizing and cell copy, ValueViewer JSON tree (JsonViewer treeview)                              | ✅     |
| Achievement secret tier: AchievementCard `secret` and `hint`, AchievementCan `hint`                                              | ✅     |
| StorageCleanup (reclaimable items, InlineConfirm, running, done, error), CleanupNotice                                           | ✅     |
| PermissionsDelta (added with risky pills, removed, unchanged collapsed; app updates, skill and token reviews)                    | ✅     |
| LevelCard (level number and title, ring and points from props)                                                                   | ✅     |
| DataDropTarget `error` (rejected drop, dismissible) and `over` (overlay without a drag)                                          | ✅     |
| CodeEditor (CodeMirror 6: diagnostics, read-only cap, save, escape hint), SkillReview (diff, PermissionsDelta, apply or discard) | ✅     |
| TextButton (inline text action in sentences and cells; `agent-link` token)                                                       | ✅     |
| DataGrid column menu (Wider, Narrower, Reset width: the single-pointer alternative to dragging)                                  | ✅     |

## 3b. Files

| Piece                                                                                                | Status |
| ---------------------------------------------------------------------------------------------------- | ------ |
| StorageTree (roots with usage, folders, system folders hidden)                                       | ✅     |
| FileBrowser (FileList, FileGrid): filter, sort, select, paging, cap note, asleep notice              | ✅     |
| Breadcrumbs, BulkBar, FilePreview (image, text with edit, PDF, APK, audio, folder)                   | ✅     |
| FileIcon, FileThumb, FileActorIcon, FileActorName; helpers (`formatSize`, `fileKindOf`, `sortFiles`) | ✅     |
| CopyMoveDialog, UploadDialog, NewFolderDialog; FileGrid 2-D arrow keys; BulkBar Move to              | ✅     |

## 3c. Mail, calls and contacts

| Piece                                                                                      | Status |
| ------------------------------------------------------------------------------------------ | ------ |
| MailFolderList, MessageList, MessageView (plain text only, never HTML), MailComposer       | ✅     |
| CallList, CallView with Dialpad, VoicemailPlayer                                           | ✅     |
| ContactList, ContactCard, ContactAvatar, LoadMore                                          | ✅     |
| ActionTile, MessageThread (people bubbles), ReplyComposer inline for SMS threads           | ✅     |
| SmsThreadList, LineTag, AliasCard, CodeCard, ParcelCard, LineSettings, MailAccountSettings | ✅     |
| LineCard (Numbers lines), AccountCard (Mail accounts)                                      | ✅     |

HTML mail stays out by design: MessageView renders plain text only, and no component renders mail HTML.

## 3d. Network

| Piece                                                                                                                 | Status |
| --------------------------------------------------------------------------------------------------------------------- | ------ |
| NetworkModeCard (direct, VPN, offline)                                                                                | ✅     |
| TrafficList (filters, paging), FlowDetail (headers, bounded body preview, binary placeholder)                         | ✅     |
| DnsRuleList, BlockRuleList, CaptureWindow; rule and traffic helpers                                                   | ✅     |
| ExitTag (24px exit pill), RuleChip (rule condition)                                                                   | ✅     |
| VpnConnectionCard, VpnImportOptions, RoutingRuleEditor, ExitPicker, DnsStats (the resolver picker is RadioGroup card) | ✅     |

## 3e. popcan.app (news and hosting)

| Piece                                                                     | Status |
| ------------------------------------------------------------------------- | ------ |
| NewsList, NewsCard, NewsArticle (structured blocks, never HTML)           | ✅     |
| ProviderCard, PlanTable, IntegrationOffNotice; `referralHref`, `safeHref` | ✅     |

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
| CameraInputCard (test card, no picture, file, live browser camera; front/back; active, idle, error, permission denied)                 | ✅     |

Device tabs: Apps (install by drop with progress; launch, stop, uninstall), Snapshots (take with label, upload,
download, restore, delete, pinned), Traffic (mode, capture window, request list with filters, flow detail with
headers and bodies), Camera (CameraInputCard in the device inspector), Location (later), Agent (QueueStrip with pause, resume,
take over, release, stop; live feed; app blocks).

## 5a. Apps

The Apps section stands in for the former Devices and Apps pages: every installed app is a workspace, and the phone
itself is one small page. `Pages/Apps` draws every screen from the pieces below (`components/apps/`).

| Piece                                                                                                                                                                                                                      | Status |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| App list: `AppList` with header and footer slots, `AppListGroup`, `AppListItem`, `AppListLink`, `AppListSkeleton`; `groupApps` puts apps in order by state                                                                 | ✅     |
| `AppStateBadge`, `AppStateText`: needs you, you, agent, next, installing, ready, turned off                                                                                                                                | ✅     |
| Board: `AppBoard`, `AppCard` (one solid colour, live picture cut by the card edge); `AppTileGrid`, `AppTile`, `AddAppTile`                                                                                                 | ✅     |
| Workspace: `AppHeader`, `AppTabs`, `AppUpdateLink`; `LiveScreen` with its three owners, `AgentPointer`                                                                                                                     | ✅     |
| `AppTaskCard` (steps, start, stop), `AppSkillCard`, `TellAgent`                                                                                                                                                            | ✅     |
| Permissions: `AgentAccessRow` (Allow, Ask me, Never), `AppAccessRow` (any choice or an own control, inherited or undone)                                                                                                   | ✅     |
| `AppHistory` by day with a paging slot; `LinkRow` and `LinkRowList` for rows that lead somewhere or do one thing                                                                                                           | ✅     |
| Updates: `AppUpdateCard`, `AppUpdateList`, `AppUpdateRow`, `AppUpdateAction`, `AppUpdatePolicy`                                                                                                                            | ✅     |
| Store search: `StoreSearch` (source choice), `StoreResultList`, `StoreResult`                                                                                                                                              | ✅     |
| Store page: `StoreHeader`, `StoreFacts`, `ScreenshotStrip` with a viewer, `StoreText`, `ReleaseNotes`, `RatingSummary`, `ReviewList`, `StoreVersionList`, `StoreNotes`, `RequestedPermissions`, `StoreLinks`, `SignerNote` | ✅     |
| Files: `ApkDrop`, `ApkCompare` (can replace, older, other signer, other package, new, unreadable)                                                                                                                          | ✅     |

## 5b. Phone, Apps and Develop of the quiet client

New arrangements beside the present ones, drawn by `Pages/Phone`, `Pages/Develop` and `Pages/Apps (quiet)`
(`apps/storybook/src/pages/quiet/`, in the shell of `Pages/Shell`). Below a window of 1024px the wide arrangement
folds; `mode` fixes one of the two.

| Piece                                                                                                                                                               | Status |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `StoreRow` (icon, name, maker, one line, facts; Install, progress, Open, Update, failed, or why it cannot be installed) in `StoreRowList` with one or two `columns` | ✅     |
| `InstalledAppRow` (version, what is new, Update or "Up to date", `disabledReason`, menu)                                                                            | ✅     |
| `AppUpdateAction` `look="soft"`, `onOpen` when done, `reasonId` for a reason shown elsewhere                                                                        | ✅     |
| `SetupList` (rows with `value` and `warning`, `visible`, "N more"; a warning is never hidden), `LinkRow` `value` and `warning`, `LinkRowList` `variant="plain"`     | ✅     |
| `ScreenList` (own screen and one per task, state in words, one chosen), `ScreenPreview` (request in place, "Open task"), `ScreenRequest`, `PhoneScreens`            | ✅     |
| `DeviceStage` `look="quiet"`: no dots, shadow or dark ground                                                                                                        | ✅     |
| `DevelopFrame` (editor, lower panel, side; two dividers; one part at a time when narrow), `DevelopSide` (tabs with counts)                                          | ✅     |
| `BottomPanel` `open` and `onOpenChange`: closes to its row of tabs; `Splitter` `orientation="horizontal"`                                                           | ✅     |

## 6. Agents and work

| Piece                                                                                                        | Status |
| ------------------------------------------------------------------------------------------------------------ | ------ |
| TaskTimeline with expandable ToolCall (args, result) (to merge with tasks' RunTimeline, which new code uses) | ✅     |
| AgentStatusStrip (on/off, backend sign-in, container, queue, usage), Stop with confirm                       | ✅     |
| TaskRow and status pill; TaskDetail facts grid; HostList (allow)                                             | ✅     |
| AgentChat (messages, composer, device select, busy reasons)                                                  | ✅     |
| ChatComposer `variant="borderless"` and ComposerPicker, for Home                                             | ✅     |
| MarkdownView and `parseMarkdown` (agent Markdown as React elements, highlighted code blocks) in ChatThread   | ✅     |
| ApprovalCard (allow, deny, expiry), OwnerPromptCard (choose, confirm, input)                                 | ✅     |
| Tasks: list with filters, notes (pin, clear, restore), observations with DiffView, runs table                | ✅     |
| Skills: list and detail (source, capabilities, params, output with barcode, runs)                            | ✅     |
| ScheduleCard (fields, approve, pause, resume, delete)                                                        | ✅     |
| ActivityTable (time, agent, device, note, action)                                                            | ✅     |
| NotificationRow (app icon, sender line, level tag, actions, mute)                                            | ✅     |

## 7. Widgets and wallet

WidgetCard with blocks (text, stat, progress, tier, list, line/bar/spark chart, barcode or QR on paper, image,
button, row, divider, updated), WidgetChart, WidgetCode, WalletFace, DevicePicker, ActionForm, WidgetFace (palettes,
figures, scenes, art, photos on glass, maps, `draw` pictures, Phosphor and Material Symbols (`ms:`) icons and the
interactive blocks). ✅

Home in the quiet look: WidgetCard `flat` (one colour per card, no gradient, no lone icons, text at 4.5:1 through
`cardPaint`) with WidgetPicture, and WidgetMosaic with its Arrange state. Wallet cards keep their gradient.
`Pages/Quiet home` puts them together; `Pages/Overview` stays until the panel moves. ✅

Page blocks (`components/pages/`): `Capture`, the camera or file input of a skill page (`document`, `qr`, `photo`);
the panel uploads the picture and runs the page's action. ✅

The wallet area (`components/wallet/`): LoyaltyCardFace and LoyaltyCardStack, OfferCard, OfferDialog and OfferArt,
TicketView with TicketNotch, ReceiptView, GiftCardView, SubscriptionView, PassView, OrderDetail, PromoCodesPane,
WalletDetailHeader and WalletDetailFooter, and StepTrack (shared with ParcelCard). ✅

## 8. Data display

| Piece                                                                                                                                    | Status |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| DataTable (controlled sort, row selection, paging, narrow-screen card stacking, regular and compact density, screen-reader-only headers) | ✅     |
| KeyValueGrid                                                                                                                             | ✅     |
| CodeBlock with copy and client tabs, CopyButton, CopyField (masked, reveal)                                                              | ✅     |
| DiffView and the `diffLines` helper                                                                                                      | ✅     |
| DiffView word marks (`diffWords`, `wordMarks`) and side-by-side mode (`splitRows`)                                                       | ✅     |
| CodeHighlight and `highlightCode` (Lezer, ts/tsx/js/jsx/json/sql/css/shell/python/go/yaml, plain otherwise), used by CodeBlock           | ✅     |
| JsonViewer, HeadersViewer (sensitive headers hidden) for traffic                                                                         | ✅     |
| DropZone with per-file progress, accept/size/count checks                                                                                | ✅     |
| Request list with filters and flow detail (Traffic tab), built from the pieces above                                                     | ✅     |

## 9. Settings, identity and auth

Settings layout with section nav; server facts; MCP endpoint and client setup; TokenList, NewToken (secret shown
once), CapabilityPicker (risky pills), DeviceScopePicker; AI providers (form, test, default, budgets, usage);
variables, secrets and logins (forms, live TOTP, CSV import, agent requests); push notifications; passkeys and
password; built-in agent settings (backend rows, sign-in flow with a user code). AuthLayout, sign-in (passkey and
password), setup and recover steps, OAuth consent, ConfirmItsYou, RecoveryPhrase grid, PublicId, integration
switches. ✅ (SettingsLayout, SettingsGroup, SettingsRow, ServerFacts, McpEndpoint, TokenList, NewToken,
CapabilityPicker, DeviceScopePicker, AiProviderForm, UsageMeter, PushSettings, PasskeyList, PasswordForm, AuthLayout,
SignInForm, SetupSteps, RecoverSteps, OAuthConsent, ConfirmItsYou, RecoveryPhraseGrid, PublicId,
IntegrationSwitches, VariablesForm, LoginForm, CsvImport with `parseCsv`). Agent requests for variables and the
built-in agent settings page are composed from these and the agent components; not built as their own pieces. 🟡

## 10. Brand and engagement

Popcan mark and wordmark (`@popcan/brand`), mascot poses, AchievementCard and the achievements page, the support page
(amounts, custom amount, status) and the support reminder. AchievementCard, LevelRing, SupportAmounts,
SpendBreakdown and GoalMeter are built (section 3a). The mark and wordmark are built ✅ (`@popcan/brand`: `PopcanMark`,
`PopcanWordmark` and the `PopcanLogo` lockup, `Brand/Logo` in Storybook); the mascot stays ⬜ until it is drawn.

The can studio (`Brand/Can` in Storybook, `apps/storybook/src/brand/can/`) is built ✅: the app icon as a 3D can with
twelve label flavours, soft-touch or gloss label, lid, tab and printed texts, plus the flat app icon it is drawn from.
Its engine is `@popcan/can`, which also exports `<Can>` for live achievement cans (`Brand/Achievement can`).

## 11. Open pieces found by the pages

The `Pages/*` stories (`apps/storybook/src/pages/`) take these shared pieces from the kit: `Callout`, `NeedsYouCard`,
`NeedsYouItem`, `MoreMenu`, `SectionHeading`, `SettingsSelect`, `ExitTag`, `RuleChip`, `KpiTile`, `RadioGroupItem`
`end`, the `ScheduleEditor` window and event kind, `TextButton`, the `text-title` 15px step and the shared sample
devices from `@popcan/storybook-kit`. The pieces below are still composed from primitives inside a page; each moves
into the kit before Popcan builds that screen.

| Piece (page, current local name)                                                                                                                                                                                                     | Status |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| Wallet: `LoyaltyCardStack` as a radio group with `selectedId`/`onSelect` and motion primitives (`CardFace`, `CardStack`)                                                                                                             | ✅     |
| Wallet: `OfferCard` and `OfferDialog` with `onActivate(id)`; offer art tones as tokens, not `[--ot:var(--color-*)]` (`OfferArt`)                                                                                                     | ✅     |
| Wallet: `TicketView`, `ReceiptView`, `GiftCardView`, `SubscriptionView`, `PassView`, order detail and the codes pane (`TicketDetail`, `ReceiptDetail`, `GiftDetail`, `SubDetail`, `PassDetail`, `OrderDetail`, `CodesMain`, `Notch`) | ✅     |
| `StepTrack` (`steps`, `current`, `label`) shared by ParcelCard and the wallet order (`Steps`)                                                                                                                                        | ✅     |
| One stacked storage bar with legend: SpendBreakdown `variant="stacked"` with a `legend` (Apps, Settings `StorageBar`, Network)                                                                                                       | ✅     |
| `StorageBar`: a disk split into parts in chart colours, free space as the track, a legend with sizes and sub-lines                                                                                                                   | ✅     |
| Home: `ServerCard` (CPU chart, memory and disk usage, pills, `onCleanUp`), `WidgetLookMenu`, `AddWidgetTile`, a footer slot on `NeedsYouCard` (`ServerCard`, `Usage`, `WidgetMenu`, `HomeWidget`)                                    | ✅     |
| `LevelSelect` and `AccessMatrix` with `onLevelChange(rowId, capabilityId, level)` (Apps `PermissionRow`, Contacts `LevelPick`, `AccessMatrix`)                                                                                       | ✅     |
| `Panel`, one surface style for page boxes (Usage `Box`, Support `card`, Network `box`, Vault `Box`, Backups, Tasks, Home), headings through `SectionHeading`; Wallet `Pane` is a layout wrapper, not a box                           | ✅     |
| `IconTile` (`tone`, `size`, `icon`; Agent, Inbox, Numbers, Usage)                                                                                                                                                                    | ✅     |
| `Chip` with `onClick` for picking one of a few things in place                                                                                                                                                                       | ✅     |
| Stacked bar chart: `WidgetChart` `kind="stacked-bar"` with an accessible table (Usage `SpendChart`)                                                                                                                                  | ✅     |
| `RouteTestForm` (`devices`, `apps`, `onTest`, `result`) on RoutingCondition `kind` (Network `RouteTest`, `matchRule`)                                                                                                                | ✅     |
| Support can art in `@popcan/brand` with the mascot (Support `CanArt`)                                                                                                                                                                | ⬜     |
| `NotificationDetailHeader` with `onMute` and `onDone` (Inbox detail header)                                                                                                                                                          | ✅     |
| Files: `RenameDialog` on the folder-name rules, `FileActionsMenu` with `onAction(action, entryId)`, delete through `AlertDialog`                                                                                                     | ✅     |
| FileGrid as one composite widget (grid or listbox) so screen readers switch to focus mode; cells hold several controls today                                                                                                         | ✅     |
| Counts that change inside a page: Files items and News posts are label functions now; the Home status ("N widgets · N servers") and the News status ("N new") are still page-built strings with no kit owner                         | ⬜     |

## 12. Stages, changes and notices

Generic pieces for pages that move work through stages and review what changed before it goes out.

| Piece                                                                                                                        | Status |
| ---------------------------------------------------------------------------------------------------------------------------- | ------ |
| `StageFlow` (`stages` with `label`, `value`, `description`, `tone`; `current`, `numbered`, `label`): stage cards with counts | ✅     |
| `Callout` `variant="bar"`: a full-width strip with a call to action, for a persistent page bar                               | ✅     |
| `ChangeGroup` (`title`, `count`) and `ChangeItem` (`kind` added/changed/removed, `title`, `action`, detail as children)      | ✅     |
| `TextDiff` (`before`, `after`): one changed sentence as `del` and `ins`                                                      | ✅     |
| `StatusLabel` (`status`, `toned`): a status dot with visible text                                                            | ✅     |
| `ChipGroup` (`items` with counts, `value`, `onValueChange`, `label`): one-of-many filter chips                               | ✅     |
| `NoticeList` and `NoticeItem` (`status`, `statusLabel`, `action`, `href` or `onSelect`): sentences that ask for an action    | ✅     |
| `KeyValueGrid` `layout="inline"`: "term · description" rows; `layout="rows"`: one name and value per line                    | ✅     |

## 13. Accessibility

The phone for screen readers, switches and voice (`components/a11y`).

| Piece                                                                                                                   | Status |
| ----------------------------------------------------------------------------------------------------------------------- | ------ |
| `DeviceA11yMirror` (`windows`, `layout` text/overlay, `project`, `focusId`, `paused`, `onAct`, `onFocus`, `onNeedMore`) | ✅     |
| Mirror model: `MirrorNode`, `MirrorWindow`, `cursorStops`, `moveCursor`, `sameNode`, `projectInto`                      | ✅     |
| `NumberOverlay` (`targets`, `project`, `onPick`) and `numberTargets`                                                    | ✅     |
| `GridOverlay` (`rows`, `columns`, `path`, `maxDepth`, `onZoom`, `onTap`), `gridArea`, `gridCenter`                      | ✅     |
| `CaptionsPanel` (`lines`, `partial`, `status`, `action`, `footer`): captions as a log with history                      | ✅     |
| `VoiceControl` (`mode`, `state`, `transcript`, `level`, `onStart`, `onEnd`, `onStop`, `onModeChange`)                   | ✅     |
| `A11yModeBadge` (`paused`, `app`, `action`)                                                                             | ✅     |

## Build order

1. Foundations and Button (done).
2. Primitives and motion primitives (sections 1–2, done).
3. Window shell and the Activity zone (3–4, done), so the demo window can be assembled as a story.
4. Device stage chrome and launcher (5, done), with the stream as a slot.
5. Data display (8), section components (3a–3d), agents and work (6), widgets (7), settings and auth (9): done.
6. Brand (10) once it is drawn; merging the duplicates listed in `docs/DECISIONS.md`.

Each step ends with stories for every state (default, variants, disabled, invalid, loading, empty, error, long text,
many and zero items, every look) and a green `make check`.
