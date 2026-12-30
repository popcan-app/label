import { describe, expect, test } from "bun:test"
import { highlightCode, highlightLanguages, resolveLanguage, type HighlightToken } from "./highlight"

const tones = (lines: readonly HighlightToken[][] | undefined) =>
  (lines ?? []).flat().flatMap((token) => (token.tone ? [`${token.tone}:${token.text.trim()}`] : []))

const text = (lines: readonly HighlightToken[][]) => lines.map((line) => line.map((token) => token.text).join(""))

describe("resolveLanguage", () => {
  test("knows the fence names agents write", () => {
    expect(resolveLanguage("TS")).toBe("typescript")
    expect(resolveLanguage(" tsx title=a.tsx")).toBe("tsx")
    expect(resolveLanguage("bash")).toBe("shell")
    expect(resolveLanguage("yml")).toBe("yaml")
    expect(resolveLanguage("golang")).toBe("go")
    expect(resolveLanguage("sqlite")).toBe("sql")
  })

  test("refuses the unknown and the prototype", () => {
    for (const name of [undefined, "", "brainfuck", "constructor", "__proto__", "toString"])
      expect(resolveLanguage(name)).toBeUndefined()
  })
})

describe("highlightCode", () => {
  test("every bundled language highlights something and keeps the text", () => {
    const samples: Record<string, string> = {
      typescript: "const a: number = 1 // one",
      tsx: "const v = <Face big={`${n}`} />",
      javascript: "function f() { return 'x' }",
      jsx: "const v = <div>{1}</div>",
      json: '{"a": 1, "b": true}',
      sql: "select count(*) from docs where code = 'x'",
      css: ".a { color: red; }",
      shell: 'echo "hi" # note',
      python: "def f():\n    return 'x'",
      go: 'package main\nfunc main() { fmt.Println("hi") }',
      yaml: "name: popcan\nport: 8080",
    }
    for (const language of highlightLanguages) {
      const code = samples[language] ?? ""
      const result = highlightCode(code, language)
      expect({ language, tones: tones(result?.lines).length > 0 }).toEqual({ language, tones: true })
      expect(text(result?.lines ?? []).join("\n")).toBe(code)
    }
  })

  test("names the parts of TypeScript", () => {
    expect(tones(highlightCode('const s = "x" // c', "ts")?.lines)).toEqual([
      "keyword:const",
      'string:"x"',
      "comment:// c",
    ])
  })

  test("names the parts of files that are read line by line", () => {
    expect(tones(highlightCode("a: 1 # one\nb: |\n  # text\n\nc: true", "yaml")?.lines)).toEqual([
      "literal:a",
      "comment:# one",
      "literal:b",
      "string:# text",
      "literal:c",
      "keyword:true",
    ])
    expect(tones(highlightCode("SELECT 'x' FROM docs -- all", "sqlite")?.lines)).toEqual([
      "keyword:SELECT",
      "string:'x'",
      "keyword:FROM",
      "comment:-- all",
    ])
  })

  test("falls back to plain for unknown languages and oversized code", () => {
    expect(highlightCode("x", "brainfuck")).toBeUndefined()
    expect(highlightCode("x", undefined)).toBeUndefined()
    expect(highlightCode("const a = 1", "ts", { maxLength: 4 })).toBeUndefined()
  })

  test("splits lines like splitLines and caps them", () => {
    const result = highlightCode("a\r\nb\rc\n\nd\n", "ts", { maxLines: 3, maxLineLength: 1 })
    expect(result && text(result.lines)).toEqual(["a", "b", "c"])
    expect(result?.hidden).toBe(2)
    expect(highlightCode("", "ts")?.lines).toEqual([[{ text: "" }]])
  })

  test("a line longer than the cap leaves the whole block plain, even past the shown lines", () => {
    expect(highlightCode("const abc = 1", "ts", { maxLineLength: 4 })).toBeUndefined()
    expect(highlightCode("a\nb\nccccc", "ts", { maxLines: 1, maxLineLength: 4 })).toBeUndefined()
    expect(highlightCode("abcd\r\nabcd", "ts", { maxLineLength: 4 })).toBeDefined()
  })

  test("gives up and stays plain when parsing runs past its time budget", () => {
    let now = 0
    const clock = () => (now += 30)
    expect(highlightCode("const a = 1\n".repeat(400), "ts", { maxMs: 50, now: clock })).toBeUndefined()
    expect(highlightCode("const a = 1", "ts", { maxMs: 50, now: () => 0 })).toBeDefined()
  })

  test("hostile long lines and deep nesting stay fast in every language", () => {
    const hostile = [
      "- ".repeat(49_999),
      "a".repeat(99_999),
      "[".repeat(99_999),
      "<a ".repeat(33_000),
      ("- ".repeat(499) + "\n").repeat(200),
      ("$(".repeat(499) + "\n").repeat(200),
      "[\n".repeat(49_999),
      "{\n".repeat(49_999),
    ]
    for (const language of highlightLanguages) {
      for (const code of hostile) {
        const start = performance.now()
        highlightCode(code, language)
        const spent = performance.now() - start
        expect({ language, head: code.slice(0, 4), slow: spent > 400 }).toEqual({
          language,
          head: code.slice(0, 4),
          slow: false,
        })
      }
    }
  })

  test("random input never throws and keeps every character", () => {
    let seed = 7
    const next = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const alphabet = "abc019 \n\r\t\"'`/*#{}()<>[];:=-+.\\$‮\u0000é"
    for (let run = 0; run < 600; run++) {
      let code = ""
      const length = Math.floor(next() * 60)
      for (let i = 0; i < length; i++) code += alphabet[Math.floor(next() * alphabet.length)] ?? ""
      const language = highlightLanguages[run % highlightLanguages.length]
      const result = highlightCode(code, language, { maxLines: Number.POSITIVE_INFINITY })
      const normal = code.replaceAll(/\r\n|\r/g, "\n")
      expect(text(result?.lines ?? []).join("\n")).toBe(normal.endsWith("\n") ? normal.slice(0, -1) : normal)
    }
  })
})
