# @popcan/storybook

Storybook 11 (`@storybook/react-vite`, addons docs and a11y) of the Popcan UI kit. Pages in `src/*.mdx` (the
Introduction now, foundations later) and every `packages/*/src/**/*.stories.tsx`. Port 6006 in development
(`make storybook`); `make build-storybook` writes `storybook-static/` at the repository root and is part of
`make check`. The a11y addon fails a story on violations (`a11y.test = "error"`).

`src/brand/can/` is the can studio (`Brand/Can`): the app icon as a three.js can, built on `@popcan/can`, and
`Brand/Achievement can`, which puts `<Can>` into `AchievementCan`. The studio loads its fonts from
`@fontsource/unbounded` and `@fontsource/inter`; three.js belongs to `@popcan/can`. See its README and
`docs/DECISIONS.md`.

`src/pages/` holds the app's screens (`Pages/<Section>`): every section of Popcan's window composed from kit components
in `PageShell` (the AppWindow with the real sidebar, activity, toolbar and status bar) with invented sample data, so
a screen can be reviewed whole. `pages.test.tsx` checks that every section has its page and that every story renders.
