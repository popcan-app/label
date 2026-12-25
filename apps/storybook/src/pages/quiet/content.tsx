import type { ReactNode } from "react"

export function QuietContent({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="h-dvh min-w-0 overflow-y-auto bg-background text-foreground [scrollbar-width:thin]">
      <div className="mx-auto grid w-full max-w-225 min-w-0 content-start gap-8 px-5 pt-10 pb-14 max-md:px-4 max-md:pt-5">
        <h1 className="min-w-0 text-3xl font-medium tracking-tight [overflow-wrap:anywhere]">{title}</h1>
        {children}
      </div>
    </main>
  )
}
