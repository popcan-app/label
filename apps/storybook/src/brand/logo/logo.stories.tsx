import { PopcanLogo, PopcanMark, PopcanWordmark } from "@popcan/brand"
import { LookGrid } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import type { ReactNode } from "react"

const SIZES = [16, 20, 24, 32, 48, 64, 128] as const

const SURFACES = [
  { name: "Background", className: "bg-background text-foreground" },
  { name: "Surface", className: "bg-surface text-foreground" },
  { name: "Stage", className: "bg-stage text-stage-foreground" },
  { name: "Brand", className: "bg-brand text-brand-foreground" },
] as const

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid min-w-0 gap-3">
      <h2 className="text-title font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Surface({ name, className, children }: { name: string; className: string; children: ReactNode }) {
  return (
    <figure className={`grid min-w-0 gap-3 rounded-xl border p-4 ${className}`}>
      <div className="flex min-h-20 flex-wrap items-center gap-6">{children}</div>
      <figcaption className="text-label opacity-70">{name}</figcaption>
    </figure>
  )
}

function LogoPage() {
  return (
    <div className="grid gap-8 p-6">
      <Section title="Lockups">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-3">
          {SURFACES.map((surface) => (
            <Surface key={surface.name} {...surface}>
              <PopcanLogo size={40} />
              <PopcanLogo size={40} variant="tile" />
              <PopcanLogo size={56} orientation="stacked" />
              <PopcanLogo size={56} orientation="stacked" variant="tile" />
            </Surface>
          ))}
        </div>
      </Section>
      <Section title="Mark">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-3">
          {SURFACES.map((surface) => (
            <Surface key={surface.name} {...surface}>
              <PopcanMark size={64} />
              <PopcanMark size={64} variant="tile" />
            </Surface>
          ))}
        </div>
      </Section>
      <Section title="Wordmark">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-3">
          {SURFACES.map((surface) => (
            <Surface key={surface.name} {...surface}>
              <PopcanWordmark size={40} />
            </Surface>
          ))}
        </div>
      </Section>
    </div>
  )
}

function SizesPage() {
  return (
    <div className="grid gap-6 p-6">
      {(["plain", "tile"] as const).map((variant) => (
        <Section key={variant} title={variant === "plain" ? "Plain mark" : "Tile mark"}>
          <div className="flex flex-wrap items-end gap-6">
            {SIZES.map((size) => (
              <figure key={size} className="grid justify-items-center gap-2">
                <PopcanMark size={size} variant={variant} label={`Popcan, ${size} pixels`} />
                <figcaption className="text-label text-muted-foreground tabular-nums">{size}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      ))}
      <Section title="Horizontal logo">
        <div className="flex flex-wrap items-end gap-6">
          {SIZES.slice(0, 6).map((size) => (
            <PopcanLogo key={size} size={size} label={`Popcan, ${size} pixels`} />
          ))}
        </div>
      </Section>
    </div>
  )
}

function LooksPage() {
  return (
    <div className="p-6">
      <LookGrid>
        <div className="grid gap-3">
          <PopcanLogo size={32} />
          <div className="flex flex-wrap items-center gap-3">
            <PopcanMark size={40} variant="tile" />
            <PopcanMark size={40} />
            <PopcanLogo size={44} orientation="stacked" variant="tile" />
          </div>
        </div>
      </LookGrid>
    </div>
  )
}

const meta = {
  title: "Brand/Logo",
  component: LogoPage,
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof LogoPage>

export default meta

type Story = StoryObj<typeof meta>

export const Overview: Story = {}

export const Sizes: Story = { render: () => <SizesPage /> }

export const EveryLook: Story = { render: () => <LooksPage /> }

export const Decorative: Story = {
  render: () => (
    <div className="flex items-center gap-2 p-6 text-sm">
      <PopcanMark decorative size={20} />
      <span>Popcan beside its decorative mark</span>
    </div>
  ),
}
