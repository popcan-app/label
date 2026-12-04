export const popover =
  "z-50 min-w-0 rounded-xl bg-popover text-popover-foreground shadow-float inset-ring inset-ring-border/70 animate-pop-in data-[state=closed]:animate-pop-out data-[side=bottom]:[--pop-y:-4px] data-[side=top]:[--pop-y:4px] data-[side=left]:[--pop-x:4px] data-[side=right]:[--pop-x:-4px]"

export const menuContent = `${popover} max-w-80 min-w-44 overflow-x-hidden overflow-y-auto p-1 [scrollbar-width:thin]`

export const menuItem =
  "relative flex min-h-7 min-w-0 items-center gap-2 rounded-md px-2 text-sm outline-none select-none data-highlighted:bg-selected data-disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"

export const menuItemDanger = "text-danger data-highlighted:bg-danger-soft [&_svg]:text-danger"

export const menuInset = "ps-7"

export const menuIndicator = "absolute start-2 grid size-4 place-items-center"

export const menuLabel = "px-2 pt-1.5 pb-1 text-2xs font-semibold text-muted-foreground [overflow-wrap:anywhere]"

export const menuSeparator = "-mx-1 my-1 h-px bg-border"

export const menuShortcut = "ms-auto ps-4 text-xs text-muted-foreground tabular-nums"

export const scrim =
  "fixed inset-0 z-50 bg-scrim animate-fade-in data-[state=closed]:animate-fade-out motion-safe:backdrop-blur-[2px]"

export const dialogSizes = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-2xl" } as const

export const dialogBox =
  "fixed inset-0 z-50 m-auto flex h-fit max-h-[85dvh] w-[calc(100%-2rem)] min-w-0 flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-overlay inset-ring inset-ring-border/70 outline-none animate-dialog-in data-[state=closed]:animate-dialog-out [--pop-y:8px]"
