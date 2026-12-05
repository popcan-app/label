export function safeHref(href: string | undefined): string | undefined {
  if (href === undefined) return undefined
  const value = href.trim()
  if (value === "" || value.length > 2048) return undefined
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    if (code <= 0x20 || code === 0x7f || code === 0x5c) return undefined
  }
  if (value.startsWith("/")) return value.startsWith("//") ? undefined : value
  if (value.startsWith("#")) return value
  const lower = value.toLowerCase()
  if (lower.startsWith("https://") || lower.startsWith("http://")) {
    return value.length > lower.indexOf("//") + 2 ? value : undefined
  }
  return undefined
}

export function referralHref(base: string, provider: string, plan?: string): string | undefined {
  const root = safeHref(base.replace(/\/+$/, ""))
  if (root === undefined || provider.trim() === "") return undefined
  const parts = [provider, plan].filter((part): part is string => part !== undefined && part.trim() !== "")
  return `${root}/r/${parts.map((part) => encodeURIComponent(part.trim())).join("/")}`
}

export type NewsBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: readonly string[]; ordered?: boolean }
  | { type: "code"; text: string }
  | { type: "note"; tone?: "info" | "warn" | "success"; title?: string; text: string }
  | { type: "link"; label: string; href: string }
