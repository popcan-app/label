import { ChevronLeft, ChevronRight, KeyRound, TriangleAlert } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/utils"
import { IconButton } from "../button"
import { pageInfo } from "../data-display/table"
import { Empty } from "../empty"
import { InlineConfirm } from "../inline-confirm"
import { LoadError } from "../load-error"
import { Skeleton } from "../skeleton"
import { Pill, Tag } from "../tag"
import {
  capabilitiesOf,
  defaultRelativeText,
  formatAgo,
  formatExpiry,
  isExpired,
  type CapabilityDef,
  type RelativeText,
} from "./settings"

const keyIcon = <KeyRound />

export interface TokenItem {
  id: string
  name: string
  hint?: string
  kind?: string
  capabilities: readonly string[]
  scope?: string
  lastUsedAt?: number | null
  expiresAt?: number | null
  revokeDisabledReason?: string
}

export interface TokenListPaging {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

export interface TokenListText {
  revoke: string
  revokeQuestion: (name: string) => string
  cancel: string
  risky: string
  morePills: (count: number) => string
  neverUsed: string
  lastUsed: (ago: string) => string
  range: (from: number, to: number, total: number) => string
  previous: string
  next: string
  pages: string
  emptyTitle: string
  emptyDescription: string
  loading: string
}

export const defaultTokenListText: TokenListText = {
  revoke: "Revoke",
  revokeQuestion: (name) => `Revoke ${name}? It stops working at once.`,
  cancel: "Cancel",
  risky: "risky",
  morePills: (count) => `+${count} more`,
  neverUsed: "Never used",
  lastUsed: (ago) => `Last used ${ago.toLowerCase()}`,
  range: (from, to, total) => `${from}–${to} of ${total}`,
  previous: "Previous page",
  next: "Next page",
  pages: "Token pages",
  emptyTitle: "No tokens yet",
  emptyDescription: "Create a token to let a script or client reach your devices.",
  loading: "Loading tokens",
}

export interface TokenListProps extends Omit<ComponentProps<"section">, "title"> {
  tokens: readonly TokenItem[]
  capabilities: readonly CapabilityDef[]
  now: number
  label?: string
  paging?: TokenListPaging
  onRevoke?: (id: string) => void
  revokingId?: string | null
  loading?: boolean
  error?: ReactNode
  onRetry?: () => void
  emptyAction?: ReactNode
  maxPills?: number
  maxItems?: number
  text?: Partial<TokenListText>
  relativeText?: Partial<RelativeText>
}

interface CapabilityPillsProps {
  ids: readonly string[]
  catalog: readonly CapabilityDef[]
  max: number
  text: TokenListText
}

function CapabilityPills({ ids, catalog, max, text }: CapabilityPillsProps) {
  const all = capabilitiesOf(ids, catalog)
  const ordered = [...all.filter((capability) => capability.risky), ...all.filter((capability) => !capability.risky)]
  const shown = ordered.slice(0, Math.max(0, max))
  const rest = ordered.length - shown.length
  if (ordered.length === 0) return null
  return (
    <ul data-slot="token-list-capabilities" className="flex min-w-0 flex-wrap gap-1">
      {shown.map((capability) => (
        <li key={capability.id} className="flex max-w-full min-w-0">
          {capability.risky ? (
            <Pill tone="warn" size="sm" data-risky="true" title={`${capability.label} · ${text.risky}`}>
              <TriangleAlert aria-hidden />
              <span className="min-w-0 truncate" dir="auto">
                {capability.label}
              </span>
              <span className="shrink-0">· {text.risky}</span>
            </Pill>
          ) : (
            <Pill size="sm" title={capability.label}>
              {capability.label}
            </Pill>
          )}
        </li>
      ))}
      {rest > 0 && (
        <li className="flex">
          <Pill size="sm" tone="outline" className="tabular-nums">
            {text.morePills(rest)}
          </Pill>
        </li>
      )}
    </ul>
  )
}

function TokenList({
  tokens,
  capabilities,
  now,
  label = "Tokens",
  paging,
  onRevoke,
  revokingId = null,
  loading = false,
  error,
  onRetry,
  emptyAction,
  maxPills = 4,
  maxItems = 100,
  text: overrides,
  relativeText,
  className,
  ...props
}: TokenListProps) {
  const text = { ...defaultTokenListText, ...overrides }
  const relative = { ...defaultRelativeText, ...relativeText }
  const info = paging ? pageInfo(paging.page, paging.pageSize, paging.total) : null
  const cap = Math.max(0, Math.floor(Number.isFinite(maxItems) ? maxItems : 0))
  const rows = tokens.slice(0, info ? Math.min(cap, Math.max(1, Math.floor(paging?.pageSize ?? cap))) : cap)
  const skeletons = Array.from({ length: Math.min(5, Math.max(1, paging?.pageSize ?? 3)) }, (_, index) => index)

  let body: ReactNode
  if (error) {
    body = <LoadError className="py-6" description={error} onRetry={onRetry} />
  } else if (loading) {
    body = (
      <div data-slot="token-list-loading" role="status" aria-label={text.loading} className="grid gap-px">
        {skeletons.map((index) => (
          <div key={index} className="flex min-h-14 items-center gap-3 px-3 py-2">
            <Skeleton className="size-7 rounded-md" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className="w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        ))}
      </div>
    )
  } else if (rows.length === 0) {
    body = (
      <Empty
        icon={keyIcon}
        title={text.emptyTitle}
        description={text.emptyDescription}
        action={emptyAction}
        className="py-6"
      />
    )
  } else {
    body = (
      <ul data-slot="token-list-items" className="grid min-w-0 divide-y divide-border">
        {rows.map((token) => {
          const expired = isExpired(token.expiresAt, now)
          const lastUsed =
            token.lastUsedAt === null || token.lastUsedAt === undefined
              ? text.neverUsed
              : text.lastUsed(formatAgo(token.lastUsedAt, now, relative))
          return (
            <li
              key={token.id}
              data-slot="token-list-item"
              data-expired={expired || undefined}
              className="flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2 px-3 py-2.5"
            >
              <span
                aria-hidden
                className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4"
              >
                <KeyRound />
              </span>
              <div className="grid min-w-0 flex-1 basis-48 gap-1">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="min-w-0 truncate text-sm font-medium" dir="auto" title={token.name}>
                    {token.name}
                  </span>
                  {token.hint && (
                    <code className="min-w-0 truncate font-mono text-xs text-muted-foreground" title={token.hint}>
                      {token.hint}
                    </code>
                  )}
                  {token.kind && (
                    <Tag size="sm" tone="outline">
                      {token.kind}
                    </Tag>
                  )}
                </div>
                <CapabilityPills ids={token.capabilities} catalog={capabilities} max={maxPills} text={text} />
                <p className="flex min-w-0 flex-wrap gap-x-1.5 text-xs text-muted-foreground tabular-nums">
                  {token.scope && (
                    <span className="min-w-0 truncate" dir="auto" title={token.scope}>
                      {token.scope}
                    </span>
                  )}
                  {token.scope && <span aria-hidden>·</span>}
                  <span>{lastUsed}</span>
                  <span aria-hidden>·</span>
                  <span className={cn(expired && "font-medium text-danger")}>
                    {formatExpiry(token.expiresAt, now, relative)}
                  </span>
                </p>
              </div>
              {onRevoke && (
                <div className="ms-auto flex max-w-full min-w-0 flex-col items-end gap-1">
                  <InlineConfirm
                    label={text.revoke}
                    question={text.revokeQuestion(token.name)}
                    confirmLabel={text.revoke}
                    cancelLabel={text.cancel}
                    confirming={revokingId === token.id}
                    disabled={Boolean(token.revokeDisabledReason)}
                    onConfirm={() => onRevoke(token.id)}
                  />
                  {token.revokeDisabledReason && (
                    <p
                      data-slot="token-list-revoke-reason"
                      className="max-w-56 min-w-0 text-end text-xs text-muted-foreground [overflow-wrap:anywhere]"
                    >
                      {token.revokeDisabledReason}
                    </p>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <section
      data-slot="token-list"
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn(
        "grid min-w-0 overflow-hidden rounded-xl bg-surface shadow-card inset-ring inset-ring-border/70",
        className,
      )}
      {...props}
    >
      {body}
      {info && paging && !error && !loading && info.total > 0 && (
        <nav
          data-slot="token-list-pager"
          aria-label={text.pages}
          className="flex min-h-10 min-w-0 flex-wrap items-center justify-end gap-2 border-t border-border px-3 py-1"
        >
          <span className="min-w-0 text-xs text-muted-foreground tabular-nums" aria-live="polite">
            {text.range(info.from, info.to, info.total)}
          </span>
          <IconButton
            size="sm"
            label={text.previous}
            disabled={!info.hasPrevious}
            onClick={() => paging.onPageChange(info.page - 1)}
          >
            <ChevronLeft aria-hidden className="rtl:rotate-180" />
          </IconButton>
          <IconButton
            size="sm"
            label={text.next}
            disabled={!info.hasNext}
            onClick={() => paging.onPageChange(info.page + 1)}
          >
            <ChevronRight aria-hidden className="rtl:rotate-180" />
          </IconButton>
        </nav>
      )}
    </section>
  )
}

export { TokenList }
