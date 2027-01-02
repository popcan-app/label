import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { parseMarkdown, type Block, type Inline } from "./markdown"
import { MarkdownView } from "./markdown-view"

function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pieces = [
  "*",
  "**",
  "_",
  "__",
  "~~",
  "`",
  "```",
  "~~~",
  "[",
  "]",
  "(",
  ")",
  "![",
  "<",
  ">",
  "\\",
  "#",
  "## ",
  "- ",
  "1. ",
  "> ",
  "---",
  "|",
  "| --- |",
  ":---:",
  "\\|",
  "\n",
  "\n\n",
  "  \n",
  "\t",
  " ",
  "a",
  "word",
  "é",
  "‮",
  "\u0000",
  "\r\n",
  "https://x.example/a",
  "javascript:alert(1)",
  "data:text/html,x",
  "<script>",
  "<img src=x onerror=alert(1)>",
  '"',
  "'",
  "ts",
  "sql",
]

function sample(next: () => number): string {
  let out = ""
  const length = Math.floor(next() * 80)
  for (let i = 0; i < length; i++) out += pieces[Math.floor(next() * pieces.length)] ?? ""
  return out
}

function links(nodes: readonly Inline[]): string[] {
  return nodes.flatMap((n) => [...(n.type === "link" ? [n.href] : []), ...("children" in n ? links(n.children) : [])])
}

function blockLinks(blocks: readonly Block[]): string[] {
  return blocks.flatMap((b) => {
    if (b.type === "quote") return blockLinks(b.blocks)
    if (b.type === "list") return b.items.flatMap((item) => blockLinks(item))
    if (b.type === "table") return [...b.head, ...b.rows.flat()].flatMap((cell) => links(cell))
    return "children" in b ? links(b.children) : []
  })
}

test("random Markdown never throws, links only to web addresses and draws no markup", () => {
  const next = random(0x5eed)
  const at = performance.now()
  for (let run = 0; run < 3000; run++) {
    const text = sample(next)
    const blocks = parseMarkdown(text)
    for (const href of blockLinks(blocks)) expect(/^https?:\/\//.test(href)).toBe(true)
    const html = renderToStaticMarkup(<MarkdownView text={text} />)
    expect(html).not.toContain("<script")
    expect(html).not.toContain("<img")
    expect(html).not.toMatch(/<[^>]*\son[a-z]+=/)
    expect(html).not.toContain('href="javascript')
    expect(html).not.toContain('href="data')
  }
  expect(performance.now() - at).toBeLessThan(20_000)
})
