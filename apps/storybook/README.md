# @popcan/storybook

Storybook 11 (`@storybook/react-vite`, addons docs and a11y) of the Popcan UI kit. Pages in `src/*.mdx` (the
Introduction now, foundations later) and every `packages/*/src/**/*.stories.tsx`. Port 6006 in development
(`make storybook`); `make build-storybook` writes `storybook-static/` at the repository root and is part of
`make check`. The a11y addon fails a story on violations (`a11y.test = "error"`).
