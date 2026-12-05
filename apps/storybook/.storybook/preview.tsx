import "./preview.css"
import { lookGlobalType, withLook } from "@popcan/storybook-kit"
import { registerCorners } from "@popcan/ui"
import { MotionProvider } from "@popcan/ui/motion"
import type { Preview } from "@storybook/react-vite"

registerCorners()

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: { look: lookGlobalType },
  initialGlobals: { look: "milk" },
  decorators: [
    (Story) => (
      <MotionProvider>
        <Story />
      </MotionProvider>
    ),
    withLook,
  ],
  parameters: {
    layout: "padded",
    controls: { expanded: true, sort: "requiredFirst" },
    a11y: { test: "error" },
    docs: { toc: true },
    backgrounds: { disable: true },
    options: {
      storySort: { order: ["Introduction", "Foundations", "Primitives", "Components", "Pages", "Brand", "*"] },
    },
  },
}

export default preview
