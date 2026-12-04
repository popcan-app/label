import "./preview.css"
import type { Preview } from "@storybook/react-vite"

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    controls: { expanded: true, sort: "requiredFirst" },
    a11y: { test: "error" },
    docs: { toc: true },
    options: {
      storySort: { order: ["Introduction", "Foundations", "Primitives", "Components", "*"] },
    },
  },
}

export default preview
