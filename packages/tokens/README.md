# @popcan/tokens

The design tokens of the Popcan UI kit as plain CSS. No build step: consumers import the stylesheets directly.

| Export                      | File             | What it will hold                                                                                                                                                                                                                                                       |
| --------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@popcan/tokens/index.css`  | `src/index.css`  | Imports the four files below in order; what an app or Storybook imports                                                                                                                                                                                                 |
| `@popcan/tokens/fonts.css`  | `src/fonts.css`  | `@font-face` rules of the kit's fonts                                                                                                                                                                                                                                   |
| `@popcan/tokens/tokens.css` | `src/tokens.css` | Semantic custom properties for `:root` (light) and `.dark`                                                                                                                                                                                                              |
| `@popcan/tokens/theme.css`  | `src/theme.css`  | Tailwind v4 `@theme inline` mapping the custom properties to utilities, the dark variant, corner utilities, overlay animations (`animate-pop-in/out`, `fade-in/out`, `dialog-in/out`; exits shorter than enters, durations equal to `@popcan/ui/motion`) and `bg-scrim` |
| `@popcan/tokens/base.css`   | `src/base.css`   | Base layer: body colours, borders, cursor rules, reduced motion (`--motion-k: 0` turns overlay moves into fades)                                                                                                                                                        |

All files are empty in stage 1. Import `tailwindcss` before `index.css`. `src/exports.test.ts` checks that every
export resolves to a file and that `index.css` imports every other stylesheet.
