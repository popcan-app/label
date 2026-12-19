import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { sampleFaces, sampleWalletPasses, sampleWidgets } from "@popcan/storybook-kit"
import {
  maxBarcodeBars,
  maxBlocks,
  maxChartBars,
  maxChartPoints,
  maxChartSeries,
  maxFields,
  maxGalleryItems,
  maxIdLength,
  maxLabelLength,
  maxListItems,
  maxQrSize,
  maxRowDepth,
  maxShortcuts,
  maxTextLength,
  maxUrlLength,
  parseWalletPass,
  parseWidget,
} from "./parse"
import { faceArts, faceIcons, facePalettes } from "./face/parse"
import {
  faceFigures,
  faceLayouts,
  faceScenes,
  faceShows,
  faceTones,
  faceWordCaps,
  maxFaceButtons,
  maxFaceChecks,
  maxFaceGridColumns,
  maxFaceGridRows,
  maxFaceOptions,
  maxFaceParts,
  maxFaceRows,
  maxFaceScroll,
  maxFaceSteps,
  maxDrawChars,
  maxDrawShapes,
  maxDrawWidth,
} from "./face/schema"
import { materialIcons } from "./face/icons"
import {
  actionFieldKinds,
  meterTones,
  walletColors,
  walletTones,
  widgetAccents,
  widgetBlockTypes,
  widgetButtonVariants,
  widgetChartKinds,
  widgetChartTones,
  widgetIcons,
  widgetSizes,
  widgetStatuses,
  widgetTones,
  widgetValueChartKinds,
} from "./schema"

type Schema = Readonly<Record<string, unknown>>

const root = JSON.parse(readFileSync(join(import.meta.dir, "widget.schema.json"), "utf8")) as Schema
const defs = root.$defs as Record<string, Schema>

const maxDepth = 64

function resolve(schema: Schema): Schema {
  const ref = schema.$ref
  if (typeof ref !== "string") return schema
  const name = ref.slice("#/$defs/".length)
  const target = defs[name]
  if (!ref.startsWith("#/$defs/") || !target) throw new Error(`unresolved ${ref}`)
  return target
}

function isPlain(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function typeOk(type: unknown, value: unknown): boolean {
  switch (type) {
    case undefined:
      return true
    case "object":
      return isPlain(value)
    case "array":
      return Array.isArray(value)
    case "string":
      return typeof value === "string"
    case "number":
      return typeof value === "number" && Number.isFinite(value)
    case "integer":
      return typeof value === "number" && Number.isInteger(value)
    case "boolean":
      return typeof value === "boolean"
    default:
      throw new Error(`unsupported type ${String(type)}`)
  }
}

const supported = new Set([
  "$ref",
  "$schema",
  "$id",
  "$defs",
  "title",
  "description",
  "pattern",
  "type",
  "const",
  "enum",
  "oneOf",
  "properties",
  "required",
  "additionalProperties",
  "items",
  "minItems",
  "maxItems",
  "minLength",
  "maxLength",
  "minimum",
  "maximum",
])

function validate(input: Schema, value: unknown, path = "", depth = 0): string[] {
  if (depth > maxDepth) return [`${path}: too deep`]
  const schema = resolve(input)
  for (const key of Object.keys(schema)) {
    if (!supported.has(key)) throw new Error(`unsupported keyword ${key}`)
  }
  if (schema.$ref !== undefined && schema !== input) return validate(schema, value, path, depth + 1)
  if (Array.isArray(schema.oneOf)) {
    const matches = (schema.oneOf as Schema[]).filter((option) => validate(option, value, path, depth + 1).length === 0)
    return matches.length === 1 ? [] : [`${path}: matches ${matches.length} of oneOf`]
  }
  if (!typeOk(schema.type, value)) return [`${path}: type`]
  if ("const" in schema && schema.const !== value) return [`${path}: const`]
  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) return [`${path}: enum`]
  const errors: string[] = []
  if (typeof value === "string") {
    let length = 0
    for (const _ of value) length += 1
    if (typeof schema.minLength === "number" && length < schema.minLength) errors.push(`${path}: minLength`)
    if (typeof schema.maxLength === "number" && length > schema.maxLength) errors.push(`${path}: maxLength`)
    if (typeof schema.pattern === "string" && !new RegExp(schema.pattern, "u").test(value))
      errors.push(`${path}: pattern`)
  }
  if (typeof value === "number") {
    if (typeof schema.minimum === "number" && value < schema.minimum) errors.push(`${path}: minimum`)
    if (typeof schema.maximum === "number" && value > schema.maximum) errors.push(`${path}: maximum`)
  }
  if (Array.isArray(value)) {
    if (typeof schema.minItems === "number" && value.length < schema.minItems) errors.push(`${path}: minItems`)
    if (typeof schema.maxItems === "number" && value.length > schema.maxItems) errors.push(`${path}: maxItems`)
    if (isPlain(schema.items)) {
      const items = schema.items
      value.forEach((item, index) => errors.push(...validate(items, item, `${path}.${index}`, depth + 1)))
    }
  }
  if (isPlain(value)) {
    const properties = (schema.properties ?? {}) as Record<string, Schema>
    for (const key of (schema.required ?? []) as string[]) {
      if (!Object.hasOwn(value, key)) errors.push(`${path}.${key}: required`)
    }
    for (const [key, item] of Object.entries(value)) {
      const sub = Object.hasOwn(properties, key) ? properties[key] : undefined
      if (sub) errors.push(...validate(sub, item, `${path}.${key}`, depth + 1))
      else if (schema.additionalProperties === false) errors.push(`${path}.${key}: additional`)
    }
  }
  return errors
}

const widgetSchema = defs.widget as Schema
const passSchema = defs.walletPass as Schema

function enumOf(name: string): unknown[] {
  return (defs[name]?.enum ?? []) as unknown[]
}

function blockVariants(): Schema[] {
  return (defs.block?.oneOf ?? []) as Schema[]
}

function blockOf(type: string): Schema {
  const found = blockVariants().find((variant) => (variant.properties as Record<string, Schema>).type?.const === type)
  if (!found) throw new Error(`no block ${type}`)
  return found
}

function both(input: Record<string, unknown>) {
  return {
    schema: validate(widgetSchema, input).length === 0,
    parser: parseWidget(input).ok && parseWidget(input).errors.length === 0,
  }
}

describe("widget.schema.json", () => {
  test("is draft 2020-12 and points at the widget definition", () => {
    expect(root.$schema).toBe("https://json-schema.org/draft/2020-12/schema")
    expect(root.$ref).toBe("#/$defs/widget")
  })

  test("enums equal the TypeScript vocabularies", () => {
    expect(enumOf("accent")).toEqual([...widgetAccents])
    expect(enumOf("tone")).toEqual([...widgetTones])
    expect(enumOf("size")).toEqual([...widgetSizes])
    expect(enumOf("status")).toEqual([...widgetStatuses])
    expect(enumOf("icon")).toEqual([...widgetIcons])
    expect(enumOf("walletTone")).toEqual([...walletTones])
    expect(enumOf("walletColor")).toEqual([...walletColors])
    expect(enumOf("meterTone")).toEqual([...meterTones])
    expect(enumOf("buttonVariant")).toEqual([...widgetButtonVariants])
    expect(enumOf("chartKind")).toEqual([...widgetChartKinds])
    expect(enumOf("valueChartKind")).toEqual([...widgetValueChartKinds])
    expect(enumOf("chartTone")).toEqual([...widgetChartTones])
    expect(enumOf("fieldKind")).toEqual([...actionFieldKinds])
    expect(enumOf("facePalette")).toEqual([...facePalettes])
    expect(enumOf("faceIcon")).toEqual([...faceIcons])
    expect(enumOf("faceArt")).toEqual([...faceArts])
    expect(enumOf("faceTone")).toEqual([...faceTones])
    expect(enumOf("faceLayout")).toEqual([...faceLayouts])
    expect(enumOf("faceFigure")).toEqual([...faceFigures])
    expect(enumOf("faceScene")).toEqual([...faceScenes])
    expect(enumOf("faceShow")).toEqual([...faceShows])
  })

  test("block variants cover exactly the block types", () => {
    const types = new Set(
      blockVariants().map((variant) => (variant.properties as Record<string, Schema>).type?.const as string),
    )
    expect([...types].toSorted()).toEqual([...widgetBlockTypes].toSorted())
  })

  test("caps equal the parser's", () => {
    expect(defs.id?.maxLength).toBe(maxIdLength)
    expect(defs.label?.maxLength).toBe(maxLabelLength)
    expect(defs.text?.maxLength).toBe(maxTextLength)
    expect(defs.imageUrl?.maxLength).toBe(maxUrlLength)
    expect(defs.fields?.maxItems).toBe(maxFields)
    const props = (type: string) => blockOf(type).properties as Record<string, Schema>
    expect((widgetSchema.properties as Record<string, Schema>).blocks?.maxItems).toBe(maxBlocks)
    expect(props("row").blocks?.maxItems).toBe(maxBlocks)
    expect(props("list").items?.maxItems).toBe(maxListItems)
    expect(props("chart").values?.maxItems).toBe(maxChartPoints)
    expect(props("shortcuts").items?.maxItems).toBe(maxShortcuts)
    expect(props("gallery").items?.maxItems).toBe(maxGalleryItems)
    const codes = blockVariants().filter((v) => (v.properties as Record<string, Schema>).type?.const === "code")
    const caps = codes.map((v) => {
      const p = v.properties as Record<string, Schema>
      return p.modules?.maxItems ?? p.bars?.maxItems
    })
    expect(caps).toEqual([maxQrSize, maxBarcodeBars])
    const stacked = (blockVariants().find((v) => (v.properties as Record<string, Schema>).kind?.const === "stacked-bar")
      ?.properties ?? {}) as Record<string, Schema>
    expect(stacked.series?.maxItems).toBe(maxChartSeries)
    expect(stacked.labels?.maxItems).toBe(maxChartBars)
    const seriesProps = ((stacked.series?.items as Schema | undefined)?.properties ?? {}) as Record<string, Schema>
    expect(seriesProps.values?.maxItems).toBe(maxChartBars)
  })

  test("the schema and the parser agree on stacked bar charts", () => {
    const base = { version: 1, id: "w", title: "T" }
    const chart = (block: Record<string, unknown>) => ({
      ...base,
      blocks: [{ type: "chart", kind: "stacked-bar", label: "Spend", ...block }],
    })
    const series = [
      { id: "a", label: "A", tone: "primary", values: [1, 2] },
      { id: "b", label: "B", values: [0, 3] },
    ]
    expect(both(chart({ series }))).toEqual({ schema: true, parser: true })
    expect(both(chart({ series, labels: ["Mon", "Tue"], startLabel: "Mon", endLabel: "Tue" }))).toEqual({
      schema: true,
      parser: true,
    })
    expect(both(chart({ series: [] }))).toEqual({ schema: false, parser: false })
    expect(both(chart({}))).toEqual({ schema: false, parser: false })
    expect(both(chart({ series: [{ id: "a", label: "A", values: [-1] }] }))).toEqual({ schema: false, parser: false })
    expect(both(chart({ series: [{ id: "a", label: "A", tone: "scarlet", values: [1] }] }))).toEqual({
      schema: false,
      parser: false,
    })
    expect(both(chart({ series, values: [1] })).schema).toBe(false)
    expect(both({ ...base, blocks: [{ type: "chart", kind: "bar", series, label: "x" }] }).schema).toBe(false)
  })

  test("the caps of a face equal the parser's", () => {
    const face = (name: string) => (defs[name]?.properties ?? {}) as Record<string, Schema>
    expect(defs.faceRows?.maxItems).toBe(maxFaceRows)
    expect(defs.faceButtons?.maxItems).toBe(maxFaceButtons)
    expect(defs.faceGrid?.maxItems).toBe(maxFaceGridRows)
    expect((defs.faceGrid?.items as Schema | undefined)?.maxItems).toBe(maxFaceGridColumns)
    for (const [key, cap] of Object.entries(faceWordCaps)) {
      expect(face("face")[key]?.maxLength).toBe(cap)
      expect(face("faceSize")[key]?.maxLength).toBe(cap)
    }
    const props = (type: string) => blockOf(type).properties as Record<string, Schema>
    expect(props("scroll").items?.maxItems).toBe(maxFaceScroll)
    expect(props("check").items?.maxItems).toBe(maxFaceChecks)
    expect(props("choice").options?.maxItems).toBe(maxFaceOptions)
    expect(props("steps").items?.maxItems).toBe(maxFaceSteps)
    expect(props("split").parts?.maxItems).toBe(maxFaceParts)
    const drawing = ((defs.facePicture?.oneOf ?? []) as Schema[]).find(
      (v) => (v.properties as Record<string, Schema>).kind?.const === "draw",
    )
    expect(((drawing?.properties ?? {}) as Record<string, Schema>).shapes?.maxItems).toBe(maxDrawShapes)
    expect(face("faceDrawShape").d?.maxLength).toBe(maxDrawChars)
    expect(face("faceDrawShape").width?.maximum).toBe(maxDrawWidth)
    const d = new RegExp(String(face("faceDrawShape").d?.pattern), "u")
    expect(d.test("M0,0\tL1\n1\r2\f3 4")).toBe(true)
    for (const sep of ["\u00a0", "\ufeff", "\u2028", "\v"]) expect(d.test(`M0${sep}0`)).toBe(false)
    expect(enumOf("faceIcon").filter((name) => String(name).startsWith("ms:"))).toEqual([...materialIcons])
  })

  test.each([...Object.entries(sampleWidgets).filter(([name]) => name !== "invalid"), ...Object.entries(sampleFaces)])(
    "sample widget %s parses cleanly and validates",
    (_, sample) => {
      const parsed = parseWidget(sample)
      expect(parsed.ok).toBe(true)
      expect(parsed.errors).toEqual([])
      expect(validate(widgetSchema, sample)).toEqual([])
      if (parsed.ok) expect(validate(widgetSchema, JSON.parse(JSON.stringify(parsed.value)))).toEqual([])
    },
  )

  test.each(Object.entries(sampleWalletPasses))("sample pass %s parses cleanly and validates", (_, sample) => {
    const parsed = parseWalletPass(sample)
    expect(parsed.ok).toBe(true)
    expect(parsed.errors).toEqual([])
    expect(validate(passSchema, sample)).toEqual([])
  })

  test("the invalid sample fails the schema and survives the parser", () => {
    expect(validate(widgetSchema, sampleWidgets.invalid).length).toBeGreaterThan(0)
    const parsed = parseWidget(sampleWidgets.invalid)
    expect(parsed.ok).toBe(true)
    if (parsed.ok) expect(validate(widgetSchema, JSON.parse(JSON.stringify(parsed.value)))).toEqual([])
  })

  test("the schema and the parser agree on ids, blank text, QR rows, integers and code points", () => {
    const base = { version: 1, id: "w", title: "T" }
    for (const bad of ["a b", "é", "\u202ex", "\u0000"])
      expect(both({ ...base, id: bad })).toEqual({ schema: false, parser: false })
    expect(both({ ...base, id: "w-1_a.b:c/d" })).toEqual({ schema: true, parser: true })
    expect(both({ ...base, title: " " })).toEqual({ schema: false, parser: false })
    const qr = (modules: unknown) => ({ ...base, blocks: [{ type: "code", kind: "qr", modules, label: "Q" }] })
    expect(both(qr(["10", "01"]))).toEqual({ schema: true, parser: true })
    expect(both(qr(["10", "011"])).parser).toBe(false)
    expect(both(qr(["10", "0a"]))).toEqual({ schema: false, parser: false })
    expect(both(qr([]))).toEqual({ schema: false, parser: false })
    expect(both({ ...base, updatedAt: 2.5 })).toEqual({ schema: false, parser: false })
    expect(both({ ...base, updatedAt: 1_800_000_000_000 })).toEqual({ schema: true, parser: true })
    const emoji = "😀".repeat(maxLabelLength)
    expect(both({ ...base, title: emoji })).toEqual({ schema: true, parser: true })
    expect(both({ ...base, title: `${emoji}😀` })).toEqual({ schema: false, parser: false })
  })

  test("the caps the schema cannot express are written in it", () => {
    const blocks = (widgetSchema.properties as Record<string, Schema>).blocks?.description
    expect(blocks).toContain(`${maxBlocks} blocks in total`)
    expect(blocks).toContain(`${maxRowDepth} deep`)
    expect(root.description).toContain("never null")
  })

  test("the checker rejects what the schema forbids", () => {
    const base = { version: 1, id: "w", title: "T" }
    expect(validate(widgetSchema, base)).toEqual([])
    expect(validate(widgetSchema, { ...base, version: 2 })).not.toEqual([])
    expect(validate(widgetSchema, { ...base, accent: "scarlet" })).not.toEqual([])
    expect(validate(widgetSchema, { ...base, extra: true })).not.toEqual([])
    expect(validate(widgetSchema, { ...base, blocks: [{ type: "marquee" }] })).not.toEqual([])
    expect(validate(widgetSchema, { ...base, blocks: [{ type: "code", kind: "qr", label: "x" }] })).not.toEqual([])
  })
})
