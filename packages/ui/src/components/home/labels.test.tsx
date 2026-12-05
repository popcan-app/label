import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import * as kit from "../../index"
import { escapeHtml, expectLabelConsts, labelConsts } from "../../lib/label-consts.test-helper"
import * as area from "./index"

const consts = labelConsts(area)

describe("home label consts", () => {
  test("every one is exported from the area and the kit", () => {
    expect(Object.keys(consts).toSorted()).toEqual(["serverCardLabels"])
    for (const [name, value] of Object.entries(consts)) expect((kit as Record<string, unknown>)[name]).toBe(value)
    expectLabelConsts(consts)
  })

  test("ServerCard renders its default labels", () => {
    const html = renderToStaticMarkup(
      <area.ServerCard
        name="lab"
        uptime="2 d"
        cpu={[1]}
        cpuNow={1}
        memory={{ used: 1, total: 2 }}
        disk={{ used: 1, total: 2 }}
      />,
    )
    const labels = area.serverCardLabels
    for (const text of [
      labels.cpuUnit,
      labels.memoryLabel,
      labels.diskLabel,
      labels.uptimeLabel("2 d"),
      labels.cpuChartLabel("lab"),
      labels.statusLabels.ok,
    ])
      expect(html).toContain(escapeHtml(text))
  })
})
