import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Camera, Code, ScrollText } from "lucide-react"
import { fn } from "storybook/test"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  args: { defaultValue: "screen", onValueChange: fn() },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Device views">
        <TabsTrigger value="screen">Screen</TabsTrigger>
        <TabsTrigger value="logs">Logs</TabsTrigger>
        <TabsTrigger value="dom">WebView DOM</TabsTrigger>
        <TabsTrigger value="traffic" disabled>
          Traffic
        </TabsTrigger>
      </TabsList>
      <TabsContent value="screen">The device screen.</TabsContent>
      <TabsContent value="logs">Logcat lines.</TabsContent>
      <TabsContent value="dom">The page tree.</TabsContent>
    </Tabs>
  ),
}

export const WithIcons: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Device views">
        <TabsTrigger value="screen">
          <Camera aria-hidden />
          Screen
        </TabsTrigger>
        <TabsTrigger value="logs">
          <ScrollText aria-hidden />
          Logs
        </TabsTrigger>
        <TabsTrigger value="dom">
          <Code aria-hidden />
          WebView DOM
        </TabsTrigger>
      </TabsList>
      <TabsContent value="screen">The device screen.</TabsContent>
      <TabsContent value="logs">Logcat lines.</TabsContent>
      <TabsContent value="dom">The page tree.</TabsContent>
    </Tabs>
  ),
}

export const ManyAndLong: Story = {
  render: (args) => (
    <Narrow width={280}>
      <Tabs {...args} defaultValue="t0">
        <TabsList aria-label="Many tabs">
          {many(10, (i) => (
            <TabsTrigger key={i} value={`t${i}`}>
              {i === 3 ? text.unbroken : `Tab ${i + 1}`}
            </TabsTrigger>
          ))}
        </TabsList>
        {many(10, (i) => (
          <TabsContent key={i} value={`t${i}`}>
            {`Panel ${i + 1}`}
          </TabsContent>
        ))}
      </Tabs>
    </Narrow>
  ),
}

export const Empty: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="No tabs" />
    </Tabs>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Tabs {...args} dir="rtl" defaultValue="a">
        <TabsList aria-label="طرق العرض">
          <TabsTrigger value="a">الشاشة</TabsTrigger>
          <TabsTrigger value="b">السجلات</TabsTrigger>
        </TabsList>
        <TabsContent value="a">شاشة الجهاز</TabsContent>
        <TabsContent value="b">سطور السجل</TabsContent>
      </Tabs>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Tabs {...args}>
        <TabsList aria-label="Device views">
          <TabsTrigger value="screen">Screen</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>
        <TabsContent value="screen">The device screen.</TabsContent>
        <TabsContent value="logs">Logcat lines.</TabsContent>
      </Tabs>
    </LookGrid>
  ),
}
