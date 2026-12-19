import { readFileSync } from "node:fs"
import { join } from "node:path"
import {
  absolutePath,
  formatPath,
  parsePath,
  transformPath,
  type PathCommand,
} from "../packages/ui/src/components/widgets/face/path"

const [from] = process.argv.slice(2)
if (!from) throw new Error("usage: bun scripts/material-icons.ts <unpacked @material-symbols/svg-400 package dir>")

const names = readFileSync(join(import.meta.dir, "material-icons.txt"), "utf8")
  .split("\n")
  .filter(Boolean)
const version = (JSON.parse(readFileSync(join(from, "package.json"), "utf8")) as { version: string }).version
const scale = 256 / 960

function compact(abs: readonly PathCommand[]): string {
  return formatPath(rounded(abs), 0)
}

function rounded(abs: readonly PathCommand[]): PathCommand[] {
  let [cx, cy, sx, sy] = [0, 0, 0, 0]
  return abs.map(({ c, v }, n) => {
    const r = v.map(Math.round)
    if (c === "Z") {
      ;[cx, cy] = [sx, sy]
      return { c: "z", v: [] }
    }
    const rel =
      c === "H"
        ? [(r[0] ?? 0) - cx]
        : c === "V"
          ? [(r[0] ?? 0) - cy]
          : c === "A"
            ? [...r.slice(0, 5), (r[5] ?? 0) - cx, (r[6] ?? 0) - cy]
            : r.map((x, k) => x - (k % 2 === 0 ? cx : cy))
    const absolute = formatPath([{ c, v: r }], 0)
    const relative = formatPath([{ c: c.toLowerCase(), v: rel }], 0)
    if (c === "H") cx = r[0] ?? cx
    else if (c === "V") cy = r[0] ?? cy
    else [cx, cy] = [r[r.length - 2] ?? cx, r[r.length - 1] ?? cy]
    if (c === "M") [sx, sy] = [cx, cy]
    return n > 0 && relative.length <= absolute.length ? { c: c.toLowerCase(), v: rel } : { c, v: r }
  })
}

const lines = names.map((name) => {
  const svg = readFileSync(join(from, "rounded", `${name}-fill.svg`), "utf8")
  if (!svg.includes('viewBox="0 -960 960 960"')) throw new Error(`${name}: unexpected viewBox`)
  const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1] ?? "")
  const d = ds
    .map((one) => {
      const cmds = parsePath(one, { chars: 100_000, commands: 100_000 })
      if (!cmds) throw new Error(`${name}: unreadable path`)
      return compact(absolutePath(transformPath(cmds, scale, 0, 960 * scale)))
    })
    .join("")
  return `  ${JSON.stringify(name)}: ${JSON.stringify(d)},`
})

const out = `/** Material Symbols Rounded, filled, weight 400 (Apache-2.0, @material-symbols/svg-400 ${version}); see NOTICE. Paths on a 256 by 256 grid. Written by scripts/material-icons.ts. */
export const materialIconPaths = {
${lines.join("\n")}
} as const
`
await Bun.write(join(import.meta.dir, "../packages/ui/src/components/widgets/face/material-icons.ts"), out)
