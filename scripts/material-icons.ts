import { readFileSync } from "node:fs"
import { join } from "node:path"
import { formatPath, parsePath, transformPath } from "../packages/ui/src/components/widgets/face/path"

const [from] = process.argv.slice(2)
if (!from) throw new Error("usage: bun scripts/material-icons.ts <unpacked @material-symbols/svg-400 package dir>")

const names = readFileSync(join(import.meta.dir, "material-icons.txt"), "utf8")
  .split("\n")
  .filter(Boolean)
const version = (JSON.parse(readFileSync(join(from, "package.json"), "utf8")) as { version: string }).version
const scale = 256 / 960

const lines = names.map((name) => {
  const svg = readFileSync(join(from, "rounded", `${name}-fill.svg`), "utf8")
  if (!svg.includes('viewBox="0 -960 960 960"')) throw new Error(`${name}: unexpected viewBox`)
  const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1] ?? "")
  const d = ds
    .map((one) => {
      const cmds = parsePath(one, { chars: 100_000, commands: 100_000 })
      if (!cmds) throw new Error(`${name}: unreadable path`)
      return formatPath(transformPath(cmds, scale, 0, 960 * scale), 1)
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
