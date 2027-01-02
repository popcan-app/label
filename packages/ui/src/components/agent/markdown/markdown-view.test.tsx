import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { MarkdownView } from "./markdown-view"

const draw = (text: string) => renderToStaticMarkup(<MarkdownView text={text} />)

test("nothing an agent writes becomes markup or a picture", () => {
  const html = draw("<script>alert(1)</script>\n\n![x](https://x.example/p.png)\n\n[go](javascript:alert(1))")
  expect(html).not.toContain("<script")
  expect(html).not.toContain("<img")
  expect(html).not.toContain("href")
})

test("a link says which site it leads to and gives nothing away", () => {
  const html = draw("[your bank](https://evil.example/login)")
  expect(html).toContain('href="https://evil.example/login"')
  expect(html).toContain("(evil.example)")
  expect(html).toContain('rel="noopener noreferrer nofollow"')
})

const sample = [
  "# Offers",
  "Milk for **€0.99** and *bread* with `code` and ~~old~~.",
  "",
  "- [the shop](https://shop.example/a)",
  "- second",
  "",
  "> quoted",
  "",
  "```ts",
  "const total = items.reduce((sum, item) => sum + item.price, 0) // sum",
  "```",
  "",
  "```brainfuck",
  "++[>+<-]",
  "```",
].join("\n")

test("a whole message draws the same markup", () => {
  expect(draw(sample)).toMatchSnapshot()
})

test("headings follow the page and code blocks take their label", () => {
  const html = renderToStaticMarkup(
    <MarkdownView text={"# A\n\n### B\n\n```\nx\n```"} headingAs="h4" codeLabel="Snippet" />,
  )
  expect(html).toContain("<h4")
  expect(html).toContain("<h5")
  expect(html).toContain('aria-label="Snippet"')
})

test("an unknown language stays plain text", () => {
  const html = draw("```brainfuck\n++[>+<-]\n```")
  expect(html).not.toMatch(/<span data-tone=/)
  expect(html).toContain("++[&gt;+&lt;-]")
})

test("tables draw inside a sideways-scrollable container with column alignments", () => {
  const html = draw("| Film | Length |\n| --- | ---: |\n| **Lake** | 62 min |")
  expect(html).toContain('data-slot="markdown-table"')
  expect(html).toContain("overflow-x-auto")
  expect(html).toContain("<table")
  expect(html).toContain("<th")
  expect(html).toContain("text-end")
  expect(html).toContain("<strong>Lake</strong>")
  expect(html).toContain("62 min")
})

test("code blocks take every label and show which one was copied", () => {
  const text = "```ts\nconst a = 1\n```\n\n```\nb\n```"
  const html = renderToStaticMarkup(
    <MarkdownView
      text={text}
      onCopyCode={() => {}}
      copiedCode="const a = 1"
      copyLabel="Take a copy"
      copiedLabel="Taken"
      moreLines={(count) => `${count} hidden`}
    />,
  )
  expect(html.match(/data-state="copied"/g)?.length).toBe(1)
  expect(html.match(/data-state="idle"/g)?.length).toBe(1)
  expect(html).toContain('aria-label="Taken"')
  expect(html).toContain('aria-label="Take a copy"')
  expect(html).not.toContain(">Copy<")
  const long = renderToStaticMarkup(
    <MarkdownView text={"```\n" + "x\n".repeat(2003) + "```"} moreLines={(count) => `${count} hidden`} />,
  )
  expect(long).toContain("3 hidden")
})
