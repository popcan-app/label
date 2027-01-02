# Components

What the kit shows. The screens themselves live in the panel (`popcan/web`); what nothing imports any more is taken
out ([DECISIONS.md](DECISIONS.md)). Everything here is a dumb component: data and actions arrive as props.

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

## 3. Shell

| Piece                                                                                                                                              | Status |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Splitter (drag, arrow keys, Home/End, Enter or double click resets, sizes as props)                                                                | ✅     |
| Sidebar: brand header, SourceList (groups, rows in three sizes, toned icon tiles, dot, pill and plain counts, selection, keyboard), footer actions | ✅     |
| Inspector: Group, KeyValueRow, SwitchRow, SegmentedRow                                                                                             | ✅     |
| CommandPalette (combobox, sections, shortcuts)                                                                                                     | ✅     |
| Phone layout: list → detail push with back                                                                                                         | ✅     |
| Appearance panel: look picker, glass toggle                                                                                                        | ✅     |

The shell of the panel (`components/shell`) is one sidebar and one content area.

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

## 3a. Section components (from the canvas)

| Piece                                                                                                                                                                                  | Status |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| DatabaseStack (app with 1–3 files named, more collapsed), FileTabs, TableChips                                                                                                         | ✅     |
| DataGrid with typed cells (NULL, text, number, time, JSON, BLOB), keyboard cell selection, ValueViewer                                                                                 | ✅     |
| SchemaCards, SqlConsole (read-only copy)                                                                                                                                               | ✅     |
| EventCard with elapsed/approach fill, PastDeck, WeekGrid with now line, MonthGrid, YearGrid, CalendarList                                                                              | ✅     |
| SecretValue (mask, reveal, copy), OtpCode with ring, ActorTag                                                                                                                          | ✅     |
| FileTree, EditorTabs, BottomPanel (runs, output, problems), ArtifactList, GitPanel, CommitList                                                                                         | ✅     |
| TaskRow, KindPicker (script or AI agent), ScheduleEditor, RunStrip, RunTimeline                                                                                                        | ✅     |
| BackupStrip (30 days), KPI tiles                                                                                                                                                       | ✅     |
| ReplyComposer, inbox helpers (`countdown`, `displayText`)                                                                                                                              | ✅     |
| ChatThread with ToolCall blocks, ChatComposer, BackendCard with device-code sign-in                                                                                                    | ✅     |
| AchievementCard (tiers, progress), LevelRing, SupportAmounts, SpendBreakdown                                                                                                           | ✅     |
| `<Can>` in `@popcan/can`                                                                                                                                                               | ✅     |
| DatabaseStackGrid; data-browser helpers (SQLite affinity, cell views, bounded JSON, hex dump, grid keys)                                                                               | ✅     |
| Calendar helpers: zone-aware date math, `layoutDay` lanes, day buckets, paging                                                                                                         | ✅     |
| Vault helpers (`otpCountdown`, `splitOtp`, `maskText`, `clipText`)                                                                                                                     | ✅     |
| OutputLog, ProblemList, RunList with RunResultPill, GitStatusMark                                                                                                                      | ✅     |
| BackupLegend, Sparkline (to merge into WidgetChart's spark; new code uses WidgetChart)                                                                                                 | ✅     |
| ScheduleEditor interval window (between two times on chosen days) and "on event" kind                                                                                                  | ✅     |
| Callout, NeedsYouCard and NeedsYouItem, MoreMenu, SectionHeading, SettingsSelect, `RadioGroupItem` `end`                                                                               | ✅     |
| NeedsYouStrip, NeedsYouRow, NeedsYouAction: hairline rows answered in place                                                                                                            | ✅     |
| CalendarSourceToggles, EventDetail and EventDetailDialog (Open on device, disabled with a reason)                                                                                      | ✅     |
| DataDropTarget, DataGrid column resizing and cell copy, ValueViewer JSON tree (JsonViewer treeview)                                                                                    | ✅     |
| Achievement secret tier: AchievementCard `secret` and `hint`                                                                                                                           | ✅     |
| PermissionsDelta (added with risky pills, removed, unchanged collapsed; app updates, skill and token reviews)                                                                          | ✅     |
| LevelCard (level number and title, ring and points from props)                                                                                                                         | ✅     |
| DataDropTarget `error` (rejected drop, dismissible) and `over` (overlay without a drag)                                                                                                | ✅     |
| CodeEditor (CodeMirror 6: diagnostics, completion and help from the caller, folding, search, read-only cap, save, escape hint), SkillReview (diff, PermissionsDelta, apply or discard) | ✅     |
| TextButton (inline text action in sentences and cells; `agent-link` token)                                                                                                             | ✅     |
| DataGrid column menu (Wider, Narrower, Reset width: the single-pointer alternative to dragging)                                                                                        | ✅     |

## 3b. Files

| Piece                                                                                                | Status |
| ---------------------------------------------------------------------------------------------------- | ------ |
| StorageTree (roots with usage, folders, system folders hidden)                                       | ✅     |
| FileBrowser (FileList, FileGrid): filter, sort, select, paging, cap note, asleep notice              | ✅     |
| Breadcrumbs, BulkBar, FilePreview (image, text with edit, PDF, APK, audio, folder)                   | ✅     |
| FileIcon, FileThumb, FileActorIcon, FileActorName; helpers (`formatSize`, `fileKindOf`, `sortFiles`) | ✅     |
| CopyMoveDialog, UploadDialog, NewFolderDialog; FileGrid 2-D arrow keys; BulkBar Move to              | ✅     |
| FolderPicker (a tree of places and folders as deep as they go, filled by the app as it opens)        | ✅     |

## 3c. Mail, calls and contacts

| Piece                                                | Status |
| ---------------------------------------------------- | ------ |
| CallView with Dialpad                                | ✅     |
| ContactList, ContactAvatar, LoadMore, LineTag        | ✅     |
| MessageThread (people bubbles), ReplyComposer inline | ✅     |

No component renders mail HTML.

## 3d. Network

| Piece                                                                                                                 | Status |
| --------------------------------------------------------------------------------------------------------------------- | ------ |
| ExitTag (24px exit pill), RuleChip (rule condition)                                                                   | ✅     |
| VpnConnectionCard, VpnImportOptions, RoutingRuleEditor, ExitPicker, DnsStats (the resolver picker is RadioGroup card) | ✅     |

## 3e. popcan.app (news and hosting)

| Piece                                                           | Status |
| --------------------------------------------------------------- | ------ |
| NewsList, NewsCard, NewsArticle (structured blocks, never HTML) | ✅     |
| ProviderCard, PlanTable, IntegrationOffNotice; `safeHref`       | ✅     |

## 5. Device

| Piece                                                                                                                                  | Status |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| DeviceStage: dark stage, frame, slot for the video element                                                                             | ✅     |
| Stage overlays: waking, asleep (Wake), sleeping, failed (Retry), connecting, reconnecting, live                                        | ✅     |
| Stage badges: "Agent · X is tapping", "You are in control", agent outline                                                              | ✅     |
| StageControls (glass dock): Back, Home, Recents, Sound, More (volume, power, rotate, keyboard mode, clipboard, screenshot, fullscreen) | ✅     |
| AppIcon, LauncherGrid (sections, running task chips, tile menu)                                                                        | ✅     |
| CameraInputCard (test card, no picture, file, live browser camera; front/back; active, idle, error, permission denied)                 | ✅     |

## 5a. Apps

The Apps section stands in for the former Devices and Apps pages: every installed app is a workspace, and the phone
itself is one small page. Its pieces are in `components/apps/`.

| Piece                                                                                                                                                                                                                      | Status |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| App list: `AppList` with header and footer slots, `AppListGroup`, `AppListItem`, `AppListLink`, `AppListSkeleton`; `groupApps` puts apps in order by state                                                                 | ✅     |
| `AppStateBadge`, `AppStateText`: needs you, you, agent, next, installing, ready, turned off                                                                                                                                | ✅     |
| Board: `AppBoard`, `AppCard` (one solid colour, live picture cut by the card edge)                                                                                                                                         | ✅     |
| Workspace: `AppHeader`, `AppTabs`, `AppUpdateLink`; `LiveScreen` with its three owners, `AgentPointer`                                                                                                                     | ✅     |
| `AppTaskCard` (steps, start, stop), `AppSkillCard`, `TellAgent`                                                                                                                                                            | ✅     |
| Permissions: `AgentAccessRow` (Allow, Ask me, Never), `AppAccessRow` (any choice or an own control, inherited or undone)                                                                                                   | ✅     |
| `AppHistory` by day with a paging slot; `LinkRow` and `LinkRowList` for rows that lead somewhere or do one thing                                                                                                           | ✅     |
| Updates: `AppUpdateCard`, `AppUpdateList`, `AppUpdateRow`, `AppUpdateAction`, `AppUpdatePolicy`                                                                                                                            | ✅     |
| Store search: `StoreSearch` (source choice), `StoreResultList`, `StoreResult`                                                                                                                                              | ✅     |
| Store page: `StoreHeader`, `StoreFacts`, `ScreenshotStrip` with a viewer, `StoreText`, `ReleaseNotes`, `RatingSummary`, `ReviewList`, `StoreVersionList`, `StoreNotes`, `RequestedPermissions`, `StoreLinks`, `SignerNote` | ✅     |
| Files: `ApkDrop`, `ApkCompare` (can replace, older, other signer, other package, new, unreadable)                                                                                                                          | ✅     |

## 5b. Phone, Apps and Develop of the quiet client

Drawn by `Pages/Phone`, `Pages/Develop` and `Pages/Apps (quiet)`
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

| Piece                                                                                                      | Status |
| ---------------------------------------------------------------------------------------------------------- | ------ |
| TaskRow and status pill                                                                                    | ✅     |
| AgentChat (messages, composer, device select, busy reasons)                                                | ✅     |
| ChatComposer `variant="borderless"` and ComposerPicker, for Home                                           | ✅     |
| MarkdownView and `parseMarkdown` (agent Markdown as React elements, highlighted code blocks) in ChatThread | ✅     |

## 7. Widgets and wallet

WidgetCard with blocks (text, stat, progress, tier, list, line/bar/spark chart, barcode or QR on paper, image,
button, row, divider, updated), WidgetChart, WidgetCode, WalletFace, ActionForm, WidgetFace (palettes,
figures, scenes, art, photos on glass, maps, `draw` pictures, Phosphor and Material Symbols (`ms:`) icons and the
interactive blocks). ✅

Home in the quiet look: WidgetCard `flat` (one colour per card, no gradient, no lone icons, text at 4.5:1 through
`cardPaint`) with WidgetPicture, and WidgetMosaic with its Arrange state. Wallet cards are one flat colour too.
`Pages/Quiet home` puts them together. ✅

Page blocks (`components/pages/`): `Capture`, the camera or file input of a skill page (`document`, `qr`, `photo`);
the panel uploads the picture and runs the page's action. ✅

The wallet area (`components/wallet/`): LoyaltyCardFace and LoyaltyCardStack, OfferTile with OfferPicture,
CouponTile, ChallengeRow, OfferDialog, OfferSheet, OfferRow, ShopCardCompact, PurchaseRow, ReceiptSheet,
TicketView with TicketNotch, ReceiptView, GiftCardView, SubscriptionView, PassView, OrderDetail, PromoCodesPane,
WalletDetailHeader and WalletDetailFooter, and StepTrack. ✅

## 8. Data display

| Piece                                                                                                                                    | Status |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| DataTable (controlled sort, row selection, paging, narrow-screen card stacking, regular and compact density, screen-reader-only headers) | ✅     |
| KeyValueGrid                                                                                                                             | ✅     |
| CodeBlock with copy and client tabs, CopyButton, CopyField (masked, reveal)                                                              | ✅     |
| DiffView and the `diffLines` helper                                                                                                      | ✅     |
| DiffView word marks (`wordMarks`) and side-by-side mode (`splitRows`)                                                                    | ✅     |
| CodeHighlight and `highlightCode` (Lezer, ts/tsx/js/jsx/json/sql/css/shell/python/go/yaml, plain otherwise), used by CodeBlock           | ✅     |
| JsonViewer                                                                                                                               | ✅     |
| DropZone with per-file progress, accept/size/count checks                                                                                | ✅     |

## 9. Settings, identity and auth

SettingsMap, SettingsLayout, SettingsGroup, SettingsRow, CapabilityPicker (risky pills), UsageMeter, PasskeyList,
PasswordForm, AuthLayout, SignInForm, ConfirmItsYou, RecoveryPhraseGrid and PublicId. ✅

## 10. Brand and engagement

Popcan mark and wordmark (`@popcan/brand`), mascot poses, AchievementCard and the achievements page, the support page
(amounts, custom amount, status) and the support reminder. AchievementCard, LevelRing, SupportAmounts,
SpendBreakdown are built (section 3a). The mark and wordmark are built ✅ (`@popcan/brand`: `PopcanMark`,
`PopcanWordmark` and the `PopcanLogo` lockup, `Brand/Logo` in Storybook); the mascot stays ⬜ until it is drawn.

The can studio (`Brand/Can` in Storybook, `apps/storybook/src/brand/can/`) is built ✅: the app icon as a 3D can with
twelve label flavours, soft-touch or gloss label, lid, tab and printed texts, plus the flat app icon it is drawn from.
Its engine is `@popcan/can`, which also exports `<Can>` for live achievement cans.

## 11. Pieces the pages share

`Callout`, `NeedsYouCard`, `NeedsYouItem`, `MoreMenu`, `SectionHeading`, `SettingsSelect`, `ExitTag`, `RuleChip`,
`KpiTile`, `RadioGroupItem` `end`, the `ScheduleEditor` window and event kind, `TextButton`, the `text-title` 15px step
and the shared sample devices from `@popcan/storybook-kit`, and what follows.

| Piece (page, current local name)                                                                                                                                                                                                     | Status |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| Wallet: `LoyaltyCardStack` as a radio group with `selectedId`/`onSelect` and motion primitives (`CardFace`, `CardStack`)                                                                                                             | ✅     |
| Wallet: the offers of a shop (`OfferTile`, `CouponTile`, `ChallengeRow`, `OfferDialog`, `OfferSheet`), its purchases (`PurchaseRow`, `ReceiptSheet`) and its card and offers in a chat (`ShopCardCompact`, `OfferRow`)               | ✅     |
| Wallet: `TicketView`, `ReceiptView`, `GiftCardView`, `SubscriptionView`, `PassView`, order detail and the codes pane (`TicketDetail`, `ReceiptDetail`, `GiftDetail`, `SubDetail`, `PassDetail`, `OrderDetail`, `CodesMain`, `Notch`) | ✅     |
| `StepTrack` (`steps`, `current`, `label`) for the wallet order                                                                                                                                                                       | ✅     |
| One stacked storage bar with legend: SpendBreakdown `variant="stacked"` with a `legend` (Apps, Settings `StorageBar`, Network)                                                                                                       | ✅     |
| `StorageBar`: a disk split into parts in chart colours, free space as the track, a legend with sizes and sub-lines                                                                                                                   | ✅     |
| Home: `WidgetLookMenu`, `AddWidgetTile`, a footer slot on `NeedsYouCard`                                                                                                                                                             | ✅     |
| `LevelSelect` and `AccessMatrix` with `onLevelChange(rowId, capabilityId, level)` (Apps `PermissionRow`, Contacts `LevelPick`, `AccessMatrix`)                                                                                       | ✅     |
| `Panel`, one surface style for page boxes (Usage `Box`, Support `card`, Network `box`, Vault `Box`, Backups, Tasks, Home), headings through `SectionHeading`; Wallet `Pane` is a layout wrapper, not a box                           | ✅     |
| `IconTile` (`tone`, `size`, `icon`; Agent, Inbox, Numbers, Usage)                                                                                                                                                                    | ✅     |
| `Chip` with `onClick` for picking one of a few things in place                                                                                                                                                                       | ✅     |
| Stacked bar chart: `WidgetChart` `kind="stacked-bar"` with an accessible table (Usage `SpendChart`)                                                                                                                                  | ✅     |
| `RouteTestForm` (`devices`, `apps`, `onTest`, `result`) on RoutingCondition `kind` (Network `RouteTest`)                                                                                                                             | ✅     |
| Support can art in `@popcan/brand` with the mascot (Support `CanArt`)                                                                                                                                                                | ⬜     |
| Files: `RenameDialog` on the folder-name rules, `FileActionsMenu` with `onAction(action, entryId)`, delete through `AlertDialog`                                                                                                     | ✅     |
| FileGrid as one composite widget (grid or listbox) so screen readers switch to focus mode; cells hold several controls today                                                                                                         | ✅     |

## 12. Stages, changes and notices

Generic pieces for pages that move work through stages and review what changed before it goes out.

| Piece                                                                                                                        | Status |
| ---------------------------------------------------------------------------------------------------------------------------- | ------ |
| `StageFlow` (`stages` with `label`, `value`, `description`, `tone`; `current`, `numbered`, `label`): stage cards with counts | ✅     |
| `Callout` `variant="bar"`: a full-width strip with a call to action, for a persistent page bar                               | ✅     |
| `ChangeGroup` (`title`, `count`) and `ChangeItem` (`kind` added/changed/removed, `title`, `action`, detail as children)      | ✅     |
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
3. The shell (3, done).
4. Device stage chrome and launcher (5, done), with the stream as a slot.
5. Data display (8), section components (3a–3d), agents and work (6), widgets (7), settings and auth (9): done.
6. Brand (10) once it is drawn; merging the duplicates listed in `docs/DECISIONS.md`.

Each step ends with stories for every state (default, variants, disabled, invalid, loading, empty, error, long text,
many and zero items, every look) and a green `make check`.
