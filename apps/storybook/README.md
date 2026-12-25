# @popcan/storybook

Storybook 11 (`@storybook/react-vite`, addons docs and a11y) of the Popcan UI kit. Pages in `src/*.mdx` (the
Introduction now, foundations later) and every `packages/*/src/**/*.stories.tsx`. Port 6006 in development
(`make storybook`); `make build-storybook` writes `storybook-static/` at the repository root and is part of
`make check`. The a11y addon fails a story on violations (`a11y.test = "error"`).

`src/brand/can/` is the can studio (`Brand/Can`): the app icon as a three.js can, built on `@popcan/can`, and
`Brand/Achievement can`, which puts `<Can>` into `AchievementCan`. The studio loads its fonts from
`@fontsource/unbounded` and `@fontsource/inter`; three.js belongs to `@popcan/can`. See its README and
`docs/DECISIONS.md`.

`src/pages/` holds the shell of the panel (`Pages/Shell`) and, in `quiet/`, Home, Phone, Apps and Develop standing in
it, with invented sample data. Every other screen lives in Popcan's panel. `pages.test.tsx` and
`quiet/quiet-pages.test.tsx` check that every story renders.
