import { LookGrid, many, Narrow, sampleApp, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { InstalledAppRow, StoreRow, StoreRowList } from "./store-row"

const meta = {
  title: "Components/Apps/StoreRow",
  component: StoreRow,
  args: { name: "Weatherly", status: { kind: "available" } },
} satisfies Meta<typeof StoreRow>

export default meta
type Story = StoryObj<typeof meta>

const actions = { onClick: fn(), onInstall: fn(), onUpdate: fn(), onCancel: fn(), onOpenApp: fn() }
const facts = ["Rated 4.6", "42 MB"]

const rows = (
  <>
    <StoreRow
      name="Weatherly"
      paint={sampleApp("fjord").paint}
      maker="Fjord Labs"
      line="Rain by the minute, and a calm week view"
      facts={facts}
      status={{ kind: "available" }}
      {...actions}
    />
    <StoreRow
      name="Open Ledger"
      maker="Ledger Commons"
      line="Budgets that stay on the phone"
      status={{ kind: "downloading", progress: 0.42 }}
      {...actions}
    />
    <StoreRow
      name="Keyring"
      maker="Test Studio"
      line="Keys for shared bikes"
      status={{ kind: "installing" }}
      {...actions}
    />
    <StoreRow
      name="Attic"
      paint={sampleApp("attic").paint}
      maker="Attic Market"
      line="Buy and sell second-hand"
      status={{ kind: "update" }}
      {...actions}
    />
    <StoreRow
      name="RailGo"
      maker="RailGo Transit"
      line="Trains and tickets"
      status={{ kind: "installed" }}
      {...actions}
    />
    <StoreRow
      name="Pocket Arcade"
      maker="Sample Games"
      line="Forty small games"
      status={{ kind: "blocked", reason: "Made for a newer Android than this phone has" }}
      {...actions}
    />
    <StoreRow
      name="Notewise"
      maker="Notewise"
      line="Notes with a weekly digest"
      status={{ kind: "failed", reason: "Not enough space, 120 MB are missing" }}
      {...actions}
    />
    <StoreRow
      name="Parcelo"
      maker="Parcelo"
      line="Where your parcels are"
      status={{ kind: "waiting", reason: "After Keyring" }}
      {...actions}
    />
  </>
)

const menu = [
  { id: "open", label: "Open on the phone", onSelect: fn() },
  { id: "remove", label: "Uninstall", tone: "danger" as const, separated: true, onSelect: fn() },
]

const installed = (
  <>
    <InstalledAppRow
      name="Greenleaf Market"
      color="green"
      version="7.4.1"
      nextVersion="7.5.0"
      news="Faster checkout and a new Offers tab"
      facts={["118 MB"]}
      status={{ kind: "available" }}
      onUpdate={fn()}
      onClick={fn()}
      menu={menu}
    />
    <InstalledAppRow name="RailGo" version="4.2.0" facts={["64 MB", "2 skills"]} onClick={fn()} menu={menu} />
    <InstalledAppRow
      name="Bankly"
      color="teal"
      version="12.0"
      nextVersion="12.1"
      status={{ kind: "available" }}
      disabledReason="An agent is using it now"
      onUpdate={fn()}
      onClick={fn()}
      menu={menu}
    />
    <InstalledAppRow
      name="Notewise"
      version="2.0"
      nextVersion="2.1"
      status={{ kind: "downloading", progress: 0.7 }}
      onCancel={fn()}
      menu={menu}
    />
    <InstalledAppRow name="Attic" version="3.1" status={{ kind: "done" }} menu={menu} />
  </>
)

export const Default: Story = { render: () => <StoreRowList>{rows}</StoreRowList> }

export const TwoColumns: Story = { render: () => <StoreRowList columns={2}>{rows}</StoreRowList> }

export const OnThePhone: Story = { render: () => <StoreRowList>{installed}</StoreRowList> }

export const AsLinks: Story = {
  render: () => (
    <StoreRowList>
      <StoreRow name="Weatherly" maker="Fjord Labs" status={{ kind: "available" }} href="#weatherly" />
      <StoreRow name="RailGo" status={{ kind: "installed" }} href="#railgo" />
      <StoreRow name="Attic" status={{ kind: "installed" }} />
    </StoreRowList>
  ),
}

export const Many: Story = {
  render: () => (
    <StoreRowList columns={2}>
      {many(40, (index) => (
        <StoreRow key={index} name={`App ${index + 1}`} line="One line about it" status={{ kind: "available" }} />
      ))}
    </StoreRowList>
  ),
}

export const None: Story = { render: () => <StoreRowList columns={2} /> }

export const LongText: Story = {
  render: () => (
    <Narrow width={260}>
      <StoreRowList columns={2}>
        <StoreRow
          name={text.long}
          maker={text.unbroken}
          line={text.long}
          facts={[text.long]}
          status={{ kind: "blocked", reason: `${text.long} ${text.unbroken}` }}
          {...actions}
        />
        <InstalledAppRow
          name={text.unbroken}
          version={text.unbroken}
          nextVersion={text.long}
          news={text.long}
          status={{ kind: "failed", reason: text.unbroken }}
          onUpdate={fn()}
          menu={menu}
        />
      </StoreRowList>
    </Narrow>
  ),
}

export const LargeText: Story = {
  render: () => (
    <div data-density="large">
      <StoreRowList columns={2}>{rows}</StoreRowList>
      <StoreRowList>{installed}</StoreRowList>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <StoreRowList columns={2}>{rows}</StoreRowList>
      <StoreRowList>{installed}</StoreRowList>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <StoreRowList>{rows}</StoreRowList>
      <StoreRowList>{installed}</StoreRowList>
    </LookGrid>
  ),
}
