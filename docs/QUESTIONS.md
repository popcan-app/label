# Questions

Open questions for the maintainer, each with a recommended answer.

1. **Visibility of the kit versus Popcan.** Molo is public under Apache-2.0 and will vendor this private kit's code
   into `web/vendor`. Vendored code in a public repository is published in effect, and under which licence is
   unclear while this repository says `UNLICENSED`. Options: (a) make `label` public under Apache-2.0 like Popcan;
   (b) keep it private and license the vendored copy to Popcan under Apache-2.0 with a NOTICE; (c) make Popcan
   private. **Recommended: (a)** once stage 2 starts. The kit holds no secrets or product logic (dumb components
   only), the code ends up public through Popcan anyway, and a public repository lets Popcan's CI and contributors
   fetch it without a token. Until then it stays private and empty.
2. **The vendored path and its name in Popcan.** `web/vendor/label/{tokens,ui}` next to `web/vendor/device-screen`.
   **Recommended:** yes, with one script for both vendored dependencies so the drift check stays one rule.
3. **Brand package name.** The mascot, mark and wordmark move after the rename. **Recommended:** `@popcan/brand` in
   `packages/brand`, kept out of `@popcan/ui` so the kit stays product-neutral.
4. **Molo's own Storybook after stage 2.** Product stories need Molo's API fixtures. **Recommended:** keep a small
   Storybook in Popcan for product stories only and move every generic story here, so each story has one home.
5. **Fonts.** Molo self-hosts Onest and JetBrains Mono from fontsource. **Recommended:** `@popcan/tokens` depends on
   the two fontsource packages and `fonts.css` imports only the weights in use (400–700 and 400–500), so the app and
   the Storybook load the same files.
6. **Prop tables in Storybook.** Storybook's docgen needs TypeScript's JS API, which TypeScript 7 lacks, so
   `reactDocgen` is off and Controls show no props. Storybook suggests installing TypeScript 6 as `typescript`
   (`npm:@typescript/typescript6`) beside TypeScript 7 as `@typescript/native`. **Recommended:** do that when the
   first components land in stage 2 (prop tables matter for a kit), keeping `tsc` on TypeScript 7; until then leave
   it off, as Molo does (the Storybook build prints a TypeScript 7 warning meanwhile).

7. **Where the other sections go.** Molo's sidebar also lists Tasks, Skills, Wallet, Schedules, Agent activity, the
   built-in agent, Inbox, Storage, Settings, Achievements and Support. **Recommended:** a short "Library" group in the
   sidebar above the devices (Tasks, Skills, Wallet, Schedules, Inbox, Storage) with counts, Settings and Appearance in
   the sidebar footer, Achievements and Support reached from the Activity zone and the command palette.
8. **Confirmations.** Molo confirms inline (`role="alertdialog"` inside the card). **Recommended:** keep inline
   confirms for reversible or local actions, and a dialog (a sheet on phones) for destructive ones and ConfirmItsYou.
9. **Typeface.** Geist is the default after the demo comparison with Inter, IBM Plex Sans and Onest. **Recommended:**
   keep Geist.
10. **English defaults for product copy.** AGENTS.md allows English defaults only for generic labels, but the launcher,
    device forms, activity zone, device stage and AppearancePanel ship English defaults for product text ("Sleep when
    idle", "N more working", "You are in control") through overridable `text`/`labels` objects. **Recommended:** keep
    the defaults while Popcan is English-only (call sites stay small) and make the text objects required when
    localisation starts.
11. **Stage and sidebar tokens.** There is no device-bezel colour darker than `--stage`, no `stage-muted-foreground`
    and no frosted sticky-header utility, so components use opacity modifiers. **Recommended:** add `--stage-bezel`,
    `--stage-muted-foreground` and a `bg-sidebar-glass` utility to `@popcan/tokens` in both themes, then switch the
    device and activity components to them.
12. **Disabled controls that explain why.** A disabled button cannot take focus, so keyboard users never reach the
    reason in its title. **Recommended:** give `Button`/`IconButton` an `aria-disabled` mode (focusable, click
    guarded, no press motion) and use it in `StageControls` and wherever a reason is shown.
13. **Tokens the wave 2 components work around.** There are no `--color-ok-foreground`, `--color-warn-foreground`,
    `--color-brand-soft`, categorical calendar colours or achievement metal colours (`--tier-bronze/silver/gold`).
    **Recommended:** add the ok/warn foregrounds and `brand-soft` in both themes now (solid widgets and tints then
    need no fallback); leave calendar and tier colours on the existing tones until the brand is drawn.
14. **Story sample data.** `files-sample.ts`, `calendar/story-events.ts` and `widgets/samples.ts` live in
    `packages/ui` beside the stories. **Recommended:** move them into `@popcan/storybook-kit` the next time those
    stories change, so the UI package carries no sample data.
15. **Merging the wave 2 duplicates** listed in DECISIONS.md (timelines, countdowns, text sanitisers, hostname checks,
    sparklines, avatar and pager). **Recommended:** one shared owner each, in `data-display/` or `src/lib`, done as a
    separate change with their consumers updated together.
