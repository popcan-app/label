import { describe, expect, test } from "bun:test"
import { sampleDeviceNames, sampleDevices, sampleServers } from "./devices"

describe("sample devices", () => {
  test("ids are unique and names agree with the name map", () => {
    expect(new Set(sampleDevices.map((d) => d.id)).size).toBe(sampleDevices.length)
    for (const device of sampleDevices) expect(sampleDeviceNames[device.id]).toBe(device.name)
  })

  test("servers use reserved names only", () => {
    for (const server of Object.values(sampleServers)) expect(server).toMatch(/(\.example\.(com|net|org)|^[a-z-]+)$/)
    expect(sampleServers.primary.endsWith(".example.net")).toBe(true)
  })
})
