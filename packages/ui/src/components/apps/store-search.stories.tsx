import { LookGrid, many, Narrow, sampleApp, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Callout } from "../callout"
import { Empty } from "../empty"
import { StoreResult, StoreResultList, StoreResultSkeleton, StoreSearch, type StoreSearchProps } from "./store-search"

function Whole({
  start = "google-play",
  query: first = "",
  sources,
}: {
  start?: string
  query?: string
  sources?: StoreSearchProps["sources"]
}) {
  const [source, setSource] = useState(start)
  const [query, setQuery] = useState(first)
  return (
    <StoreSearch
      source={source}
      onSourceChange={setSource}
      sources={sources}
      query={query}
      onQueryChange={setQuery}
      onSubmit={fn()}
    />
  )
}

const meta = {
  title: "Components/Apps/StoreSearch",
  component: StoreSearch,
  args: { source: "google-play", onSourceChange: fn(), query: "", onQueryChange: fn() },
  render: () => <Whole />,
} satisfies Meta<typeof StoreSearch>

export default meta
type Story = StoryObj<typeof meta>

const results = (
  <StoreResultList>
    <StoreResult
      name="Weatherly"
      paint={sampleApp("fjord").paint}
      summary="Rain by the minute, and a calm week view"
      rating={4.6}
      size="42 MB"
      href="#weatherly"
    />
    <StoreResult
      name="Attic"
      paint={sampleApp("attic").paint}
      summary="Buy and sell second-hand"
      rating={4.2}
      status={{ kind: "update" }}
      href="#attic"
    />
    <StoreResult name="Open Ledger" licence="GPL-3.0" status={{ kind: "installed" }} href="#ledger" />
    <StoreResult name="Keyring" status={{ kind: "installing", progress: 0.2 }} href="#keyring" />
  </StoreResultList>
)

export const Default: Story = {}

export const File: Story = { render: () => <Whole start="file" /> }

export const OneSource: Story = {
  render: () => (
    <StoreSearch source="f-droid" sources={["f-droid"]} onSourceChange={fn()} query="" onQueryChange={fn()} />
  ),
}

const added = { id: "example-repo", name: "Example repository" }

export const AddedSource: Story = {
  render: () => <Whole start="example-repo" sources={["google-play", "f-droid", added, "file"]} />,
}

export const ManySources: Story = {
  render: () => (
    <Narrow>
      <Whole
        sources={[
          "google-play",
          "f-droid",
          ...many(12, (index) => ({ id: `repo-${index}`, name: index === 0 ? text.long : `Repository ${index + 1}` })),
          "file",
        ]}
      />
    </Narrow>
  ),
}

export const Results: Story = { render: () => results }

export const NothingFound: Story = {
  render: () => (
    <div className="grid gap-4">
      <Whole query="wetherly" />
      <Empty title="Nothing found in Google Play" description="Check the spelling, or look in F-Droid." />
    </div>
  ),
}

export const StoreDown: Story = {
  render: () => (
    <div className="grid gap-4">
      <Whole query="weather" />
      <Callout tone="danger" role="alert" title="Google Play does not answer">
        Try again in a minute. F-Droid and files still work.
      </Callout>
    </div>
  ),
}

export const Loading: Story = {
  render: () => (
    <StoreResultList aria-busy>
      {many(4, (index) => (
        <StoreResultSkeleton key={index} />
      ))}
    </StoreResultList>
  ),
}

export const Many: Story = {
  render: () => (
    <StoreResultList>
      {many(50, (index) => (
        <StoreResult key={index} name={`App ${index + 1}`} rating={(index % 5) + 0.5} onClick={fn()} />
      ))}
    </StoreResultList>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow>
      <Whole query={text.long} />
      <StoreResultList>
        <StoreResult
          name={text.long}
          summary={text.long}
          licence={text.unbroken}
          status={{ kind: "installed" }}
          onClick={fn()}
        />
        <StoreResult name={text.unbroken} summary={text.unbroken} disabled />
      </StoreResultList>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" className="grid gap-4">
      <Whole />
      {results}
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Whole />
      {results}
    </LookGrid>
  ),
}
