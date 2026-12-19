import { jsonLanguage } from "@codemirror/lang-json"
import { javascriptLanguage, jsxLanguage, tsxLanguage, typescriptLanguage } from "@codemirror/lang-javascript"
import { SQLite } from "@codemirror/lang-sql"
import { StreamLanguage } from "@codemirror/language"
import { css } from "@codemirror/legacy-modes/mode/css"
import { go } from "@codemirror/legacy-modes/mode/go"
import { python } from "@codemirror/legacy-modes/mode/python"
import { shell } from "@codemirror/legacy-modes/mode/shell"
import { yaml } from "@codemirror/legacy-modes/mode/yaml"
import type { Parser } from "@lezer/common"
import { highlightTree, tagHighlighter, tags } from "@lezer/highlight"

export type HighlightLanguage =
  | "typescript"
  | "tsx"
  | "javascript"
  | "jsx"
  | "json"
  | "sql"
  | "css"
  | "shell"
  | "python"
  | "go"
  | "yaml"

export type HighlightTone = "keyword" | "string" | "literal" | "comment" | "function" | "type" | "invalid"

export interface HighlightToken {
  text: string
  tone?: HighlightTone
}

export interface HighlightedLines {
  lines: HighlightToken[][]
  hidden: number
  clipped: boolean
}

export interface HighlightLimits {
  maxLength?: number
  maxLines?: number
  maxLineLength?: number
}

const aliases: Record<string, HighlightLanguage> = {
  ts: "typescript",
  typescript: "typescript",
  mts: "typescript",
  cts: "typescript",
  tsx: "tsx",
  js: "javascript",
  javascript: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "jsx",
  json: "json",
  sql: "sql",
  sqlite: "sql",
  css: "css",
  sh: "shell",
  bash: "shell",
  shell: "shell",
  zsh: "shell",
  py: "python",
  python: "python",
  go: "go",
  golang: "go",
  yaml: "yaml",
  yml: "yaml",
}

export const highlightLanguages: readonly HighlightLanguage[] = [
  "typescript",
  "tsx",
  "javascript",
  "jsx",
  "json",
  "sql",
  "css",
  "shell",
  "python",
  "go",
  "yaml",
]

export function resolveLanguage(name: string | undefined): HighlightLanguage | undefined {
  if (!name) return undefined
  const key = name.trim().split(/\s/, 1)[0]?.toLowerCase() ?? ""
  return Object.hasOwn(aliases, key) ? aliases[key] : undefined
}

const parsers = new Map<HighlightLanguage, Parser>()

function parserOf(language: HighlightLanguage): Parser {
  const known = parsers.get(language)
  if (known) return known
  const made = {
    typescript: () => typescriptLanguage.parser,
    tsx: () => tsxLanguage.parser,
    javascript: () => javascriptLanguage.parser,
    jsx: () => jsxLanguage.parser,
    json: () => jsonLanguage.parser,
    sql: () => SQLite.language.parser,
    css: () => StreamLanguage.define(css).parser,
    shell: () => StreamLanguage.define(shell).parser,
    python: () => StreamLanguage.define(python).parser,
    go: () => StreamLanguage.define(go).parser,
    yaml: () => StreamLanguage.define(yaml).parser,
  }[language]()
  parsers.set(language, made)
  return made
}

const tones: readonly HighlightTone[] = ["keyword", "string", "literal", "comment", "function", "type", "invalid"]

const highlighter = tagHighlighter([
  { tag: tags.keyword, class: "1" },
  { tag: [tags.string, tags.regexp, tags.escape], class: "2" },
  { tag: [tags.number, tags.bool, tags.null, tags.atom, tags.literal], class: "3" },
  { tag: tags.comment, class: "4" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], class: "5" },
  { tag: [tags.typeName, tags.className, tags.namespace], class: "6" },
  { tag: tags.invalid, class: "7" },
])

function whole(value: number, fallback: number): number {
  if (Number.isNaN(value)) return fallback
  if (value === Number.POSITIVE_INFINITY) return Number.MAX_SAFE_INTEGER
  return Math.max(0, Math.floor(value))
}

function lineTokens(code: string, toneAt: Uint8Array, start: number, stop: number): HighlightToken[] {
  const tokens: HighlightToken[] = []
  let from = start
  for (let index = start + 1; index <= stop; index += 1) {
    if (index < stop && toneAt[index] === toneAt[from]) continue
    const tone = tones[(toneAt[from] ?? 0) - 1]
    tokens.push(tone ? { text: code.slice(from, index), tone } : { text: code.slice(from, index) })
    from = index
  }
  return tokens.length > 0 ? tokens : [{ text: "" }]
}

export function highlightCode(
  code: string,
  language: string | undefined,
  { maxLength = 100_000, maxLines = 2000, maxLineLength = 4000 }: HighlightLimits = {},
): HighlightedLines | undefined {
  const resolved = resolveLanguage(language)
  if (!resolved || code.length > whole(maxLength, 0)) return undefined
  const toneAt = new Uint8Array(code.length)
  try {
    const tree = parserOf(resolved).parse(code)
    highlightTree(tree, highlighter, (from, to, classes) => {
      const tone = Number(classes.split(" ")[0])
      if (tone > 0) toneAt.fill(tone, Math.max(0, from), Math.min(code.length, to))
    })
  } catch {
    return undefined
  }
  const limit = whole(maxLines, 0)
  const width = Math.max(1, whole(maxLineLength, 1))
  const lines: HighlightToken[][] = []
  let hidden = 0
  let clipped = false
  if (code.length === 0) return { lines: [[{ text: "" }]], hidden: 0, clipped: false }
  const end = code.endsWith("\r\n")
    ? code.length - 2
    : code.endsWith("\n") || code.endsWith("\r")
      ? code.length - 1
      : code.length
  let start = 0
  while (start <= end) {
    let stop = start
    while (stop < end && code[stop] !== "\n" && code[stop] !== "\r") stop += 1
    if (lines.length < limit) {
      const cut = stop - start > width
      if (cut) clipped = true
      lines.push(lineTokens(code, toneAt, start, cut ? start + width : stop))
    } else {
      hidden += 1
    }
    if (stop >= end) break
    start = code[stop] === "\r" && code[stop + 1] === "\n" ? stop + 2 : stop + 1
  }
  return { lines, hidden, clipped }
}
