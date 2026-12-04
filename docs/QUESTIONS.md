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

7. **Cursor in a desktop-style window.** UI-5 in formula asks for the pointer cursor on every interactive element;
   desktop programs keep the arrow. **Recommended:** keep the pointer for links only and the arrow for controls,
   changing UI-5 in formula, since the window is meant to feel like a program. Until then the kit follows UI-5.
8. **Where the other sections go.** Molo's sidebar also lists Tasks, Skills, Wallet, Schedules, Agent activity, the
   built-in agent, Inbox, Storage, Settings, Achievements and Support. **Recommended:** a short "Library" group in the
   sidebar above the devices (Tasks, Skills, Wallet, Schedules, Inbox, Storage) with counts, Settings and Appearance in
   the sidebar footer, Achievements and Support reached from the Activity zone and the command palette.
9. **Confirmations.** Molo confirms inline (`role="alertdialog"` inside the card). **Recommended:** keep inline
   confirms for reversible or local actions, and a dialog (a sheet on phones) for destructive ones and ConfirmItsYou.
10. **Typeface.** Geist is the default after the demo comparison with Inter, IBM Plex Sans and Onest. **Recommended:**
    keep Geist.
