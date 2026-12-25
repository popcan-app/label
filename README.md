# label

The Popcan UI kit: design tokens, dumb React components and the Storybook that shows them. Popcan
([popcan.app](https://popcan.app)) is a virtual phone on your own server that runs Android apps; its web panel consumes this kit.

Status: the redesign has started (2026-12-04). The seven looks, the Tailwind theme, corners, fonts, the press motion
and `Button` are in place; [docs/COMPONENTS.md](docs/COMPONENTS.md) lists everything the kit has to show and the
order it is built in. Nothing is published to a registry.

The name: the label is the printed skin of a can, the part of Popcan people actually see.

## Packages

| Path                     | Package                 | What                                                                                 |
| ------------------------ | ----------------------- | ------------------------------------------------------------------------------------ |
| `packages/tokens`        | `@popcan/tokens`        | CSS custom properties for light and dark, the Tailwind v4 theme, base styles, fonts  |
| `packages/ui`            | `@popcan/ui`            | Dumb React components: shadcn primitives (`radix-nova`) and generic kit components   |
| `packages/can`           | `@popcan/can`           | The three.js can: `<Can>`, `createCanRenderer`, `validateTabIcon`, the studio engine |
| `packages/brand`         | `@popcan/brand`         | The brand: `<PopcanMark>`, `<PopcanWordmark>`, `<PopcanLogo>`                        |
| `packages/storybook-kit` | `@popcan/storybook-kit` | Decorators, toolbar globals and sample data shared by stories                        |
| `apps/storybook`         | `@popcan/storybook`     | Storybook 11 (port 6006): Introduction, foundations and every story of the packages  |

## Commands

Tools come from `mise.toml` (`mise install` once, then `mise exec -- <cmd>` when the shell does not activate mise).

| Command                | What                                                                           |
| ---------------------- | ------------------------------------------------------------------------------ |
| `make check`           | The gate: oxfmt check, oxlint, tsc, bun test, Storybook build, `formula check` |
| `make storybook`       | Storybook on :6006                                                             |
| `make build-storybook` | Storybook into `storybook-static/`                                             |
| `make fmt`             | oxfmt                                                                          |

`formula check` uses an installed `formula`, else runs from the sibling checkout `../formula` (the rules repository; clone it next to this one, run `mise trust ../formula/mise.toml` once, or point `FORMULA_DIR` elsewhere). Without either, `make formula` stops with a message saying so.

## Docs

- [AGENTS.md](AGENTS.md) and [docs/RULES.md](docs/RULES.md): rules for contributors and agents, the component rules
- [docs/PLAN.md](docs/PLAN.md): stages, what the kit is built in and how Popcan consumes the kit
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): packages, how styles and stories are wired, the gate
- [docs/DECISIONS.md](docs/DECISIONS.md): decisions taken and why
- [docs/QUESTIONS.md](docs/QUESTIONS.md): open questions for the maintainer, each with a recommended answer
- `packages/*/README.md`, `apps/storybook/README.md`: each package

## License

The kit is source available under the [PolyForm Shield License 1.0.0](LICENSE). You may use it for free, at home and at
work, change it and share it, but not to provide a product that competes with Popcan, even a free one. The licence text
governs. Versions published under Apache-2.0 before 2026-12-09 stay available under it.

Third-party parts keep their own licences; their notices are in [NOTICE](NOTICE). Contributions from outside need the
agreement in [CLA.md](CLA.md); [CONTRIBUTING.md](CONTRIBUTING.md) says how.

## Trademarks

Popcan is an independent product. It is not affiliated with, endorsed by or sponsored by the companies named here. Android, Chromium, Gemini, Google and Google Play are trademarks of Google LLC. Claude and Claude Code are trademarks of Anthropic, PBC. OpenAI, ChatGPT and Codex are trademarks of OpenAI. GitHub and GitHub Copilot are trademarks of GitHub, Inc. Docker is a trademark of Docker, Inc. "WireGuard" and the "WireGuard" logo are registered trademarks of Jason A. Donenfeld. Other names belong to their owners.
