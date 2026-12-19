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

  test("falls back to plain for unknown languages and oversized code", () => {
    expect(highlightCode("x", "brainfuck")).toBeUndefined()
    expect(highlightCode("x", undefined)).toBeUndefined()
    expect(highlightCode("const a = 1", "ts", { maxLength: 4 })).toBeUndefined()
  })

  test("splits lines like splitLines and caps them", () => {
    const result = highlightCode("a\r\nb\rc\n\nd\n", "ts", { maxLines: 3, maxLineLength: 1 })
    expect(result && text(result.lines)).toEqual(["a", "b", "c"])
    expect(result?.hidden).toBe(2)
    const long = highlightCode("const abc = 1", "ts", { maxLineLength: 4 })
    expect(long && text(long.lines)).toEqual(["cons"])
    expect(long?.clipped).toBe(true)
    expect(highlightCode("", "ts")?.lines).toEqual([[{ text: "" }]])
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
