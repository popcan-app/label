import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { dialogTitle, menuContent, menuItem } from "../lib/overlay"
import { cn } from "../lib/utils"
import { duration } from "../motion/tokens"
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "./alert-dialog"
import { Button } from "./button"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "./context-menu"
import { Dialog, DialogContent, DialogTrigger } from "./dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"
import { Kbd } from "./kbd"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { Tooltip } from "./tooltip"

const theme = readFileSync(join(import.meta.dir, "../../../tokens/src/theme.css"), "utf8")

function animationMs(name: string): number {
  const found = theme.match(new RegExp(`--animate-${name}: [a-z-]+ (\\d+)ms`))
  if (!found?.[1]) throw new Error(`no --animate-${name}`)
  return Number(found[1])
}

describe("overlay motion tokens", () => {
  test("CSS durations equal the motion tokens", () => {
    expect(animationMs("pop-in") / 1000).toBe(duration.base)
    expect(animationMs("fade-in") / 1000).toBe(duration.base)
    expect(animationMs("dialog-in") / 1000).toBe(duration.slow)
    for (const name of ["pop-out", "fade-out", "dialog-out"]) expect(animationMs(name) / 1000).toBe(duration.fast)
  })

  test("every exit is faster than its enter", () => {
    expect(animationMs("pop-out")).toBeLessThan(animationMs("pop-in"))
    expect(animationMs("fade-out")).toBeLessThan(animationMs("fade-in"))
    expect(animationMs("dialog-out")).toBeLessThan(animationMs("dialog-in"))
  })
})

describe("closed overlays", () => {
  test("render their trigger and nothing else", () => {
    const markup = renderToStaticMarkup(
      <>
        <Tooltip content="hidden-tooltip">
          <Button>t1</Button>
        </Tooltip>
        <Popover>
          <PopoverTrigger>t2</PopoverTrigger>
          <PopoverContent>hidden-popover</PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger>t3</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>hidden-item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ContextMenu>
          <ContextMenuTrigger>t4</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>hidden-context</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <Dialog>
          <DialogTrigger>t5</DialogTrigger>
          <DialogContent title="hidden-dialog" />
        </Dialog>
        <AlertDialog>
          <AlertDialogTrigger>t6</AlertDialogTrigger>
          <AlertDialogContent title="hidden-alert" description="d" confirmLabel="ok" onConfirm={() => {}} />
        </AlertDialog>
      </>,
    )
    for (const trigger of ["t1", "t2", "t3", "t4", "t5", "t6"]) expect(markup).toContain(`>${trigger}<`)
    expect(markup).not.toContain("hidden-")
    expect(markup.match(/aria-haspopup="(menu|dialog)"/g)?.length).toBeGreaterThanOrEqual(3)
    expect(markup).toContain('aria-expanded="false"')
  })
})

describe("overlay shape", () => {
  test("menus round at 10px, their items at 6px, dialog titles use the 16px step", () => {
    expect(
      cn(menuContent)
        .split(" ")
        .filter((c) => c.startsWith("rounded-")),
    ).toEqual(["rounded-lg-plus"])
    expect(
      cn(menuItem)
        .split(" ")
        .filter((c) => c.startsWith("rounded-")),
    ).toEqual(["rounded-sm-plus"])
    expect(cn(dialogTitle)).toContain("text-md")
  })
})

describe("Kbd", () => {
  test("is a kbd element and escapes its text", () => {
    const markup = renderToStaticMarkup(<Kbd>{"<b>⌘</b>"}</Kbd>)
    expect(markup.startsWith("<kbd")).toBe(true)
    expect(markup).toContain("&lt;b&gt;")
  })
})
