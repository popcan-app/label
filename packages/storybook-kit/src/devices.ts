export type SampleDeviceId = "phone" | "tablet" | "daily"

export interface SampleDevice {
  id: SampleDeviceId
  name: string
  short: string
  tablet: boolean
  server: string
}

export const sampleServers = { primary: "lab.example.net", node: "home-box" } as const

export const sampleDevices: readonly SampleDevice[] = [
  { id: "phone", name: "Phone 6.1″", short: "Phone", tablet: false, server: sampleServers.primary },
  { id: "tablet", name: "Tablet 11″", short: "Tablet", tablet: true, server: sampleServers.primary },
  { id: "daily", name: "Daily", short: "Daily", tablet: false, server: sampleServers.node },
]

export const sampleDeviceNames: Record<SampleDeviceId, string> = {
  phone: "Phone 6.1″",
  tablet: "Tablet 11″",
  daily: "Daily",
}
