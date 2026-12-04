import type { ReactNode } from "react"

export function Narrow({ children, width = 220 }: { children: ReactNode; width?: number }) {
  return (
    <div className="min-w-0 border border-dashed p-2" style={{ width }}>
      {children}
    </div>
  )
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
}

export function Stack({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-col items-start gap-4">{children}</div>
}
