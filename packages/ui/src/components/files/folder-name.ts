export type FolderNameProblem = "empty" | "invalid" | "tooLong" | "exists"

export const maxFolderNameLength = 255

const reserved = new Set(["/", "\\", ":", "*", "?", '"', "<", ">", "|"])

/** `strict` refuses what Android and Windows cannot hold; `any` only what no folder can. */
export type NameRule = "strict" | "any"

function hasBadChar(name: string): boolean {
  for (const char of name) {
    const code = char.codePointAt(0) ?? 0
    if (code < 0x20 || code === 0x7f || reserved.has(char)) return true
    if (
      (code >= 0x200e && code <= 0x200f) ||
      (code >= 0x202a && code <= 0x202e) ||
      (code >= 0x2066 && code <= 0x2069)
    ) {
      return true
    }
  }
  return false
}

export function folderNameKey(name: string, rule: NameRule = "strict"): string {
  return rule === "any" ? name.trim() : name.trim().toLowerCase()
}

export function checkFolderName(
  name: string,
  existing: readonly string[] = [],
  rule: NameRule = "strict",
): FolderNameProblem | null {
  const trimmed = name.trim()
  if (trimmed === "") return "empty"
  if (trimmed.length > maxFolderNameLength) return "tooLong"
  if (trimmed === "." || trimmed === "..") return "invalid"
  if (rule === "any" ? /[/\0]/.test(trimmed) : trimmed.endsWith(".") || hasBadChar(trimmed)) return "invalid"
  const key = folderNameKey(trimmed, rule)
  if (existing.some((other) => folderNameKey(other, rule) === key)) return "exists"
  return null
}
