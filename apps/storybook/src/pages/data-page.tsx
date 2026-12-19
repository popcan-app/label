import {
  Button,
  CopyButton,
  DataDropTarget,
  databaseAccept,
  DatabaseStack,
  DatabaseStackGrid,
  DataGrid,
  DataTable,
  FileTabs,
  Input,
  InspectorBox,
  InspectorGroup,
  KeyValueList,
  KeyValueRow,
  SchemaCards,
  SegmentedControl,
  SegmentedControlItem,
  SqlConsole,
  StatusDot,
  TableChips,
  Tag,
  UploadDialog,
  ValueViewer,
  cellCopyText,
  makeTimeFormatter,
  viewCell,
  type CellValue,
  type DatabaseFile,
  type DataColumn,
  type DataTableColumn,
  type DropZoneItem,
  type GridCell,
  type Rejection,
  type SchemaIndex,
  type Status,
} from "@popcan/ui"
import { DatabaseZap, KeyRound, Search } from "lucide-react"
import { useCallback, useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"
import type { SectionId } from "./sections"

export interface DataTable {
  rows: number
  columns: DataColumn[]
  data: CellValue[][]
  indexes?: SchemaIndex[]
}

export interface DataStack {
  id: string
  name: string
  description?: string
  icon: ReactNode
  files: DatabaseFile[]
}

export interface DataGroup {
  key: string
  label: string
  status?: Status
  statusLabel?: string
  note?: string
  stacks: DataStack[]
}

export type DataView = "data" | "schema" | "sql"

export interface DataPageConfig {
  section: SectionId
  subtitle: string
  unit: string
  filterLabel: string
  groups: DataGroup[]
  tables: (stack: DataStack) => Record<string, DataTable>
  path: (stack: DataStack, file: string) => string
  sql: (stack: DataStack) => string
  sqlNote: string
  fileRows: (stack: DataStack, file: string) => [string, ReactNode][]
  extra?: (stack: DataStack, file: string) => ReactNode
  import?: DataImport
}

export interface DataImport {
  buttonLabel: string
  dialogTitle: string
  destination: string
  dropTitle: string
  dropDescription: string
  dropRejected: (name: string) => string
}

export interface DataPageProps {
  config: DataPageConfig
  start: [string, string, string]
  view?: DataView
  loading?: boolean
  importing?: boolean
  dropping?: boolean
  dropError?: string
  startCell?: GridCell
}

export function col(
  name: string,
  declaredType: string,
  type: DataColumn["type"],
  primaryKey = false,
  notNull = false,
): DataColumn {
  return { name, declaredType, type, primaryKey, notNull }
}

export function blob(size: number, mime: string, seed: number): CellValue {
  return { type: "blob", size, mime, bytes: Array.from({ length: 48 }, (_, i) => (i * 37 + seed * 11) % 256) }
}

const searchIcon = <Search aria-hidden />
const firstCell: GridCell = { row: 0, col: 1 }

const isImageBlob = (value: CellValue | undefined) =>
  typeof value === "object" && value !== null && value.type === "blob" && (value.mime ?? "").startsWith("image/")

const blobPreview = (
  <span className="squircle block h-15 w-24 rounded-lg bg-linear-135 from-ok to-primary shadow-card" />
)

const utc = makeTimeFormatter("UTC")

function ResultCell({ value, column }: { value: CellValue | undefined; column: DataColumn }) {
  const view = viewCell(value ?? null, column, utc)
  if (view.kind === "null") return <span className="font-mono text-2xs text-muted-foreground italic">NULL</span>
  if (view.kind === "text")
    return (
      <span className="block truncate" dir="auto" title={view.full}>
        {view.text}
      </span>
    )
  return (
    <span className="block truncate font-mono text-xs tabular-nums">{view.kind === "time" ? view.raw : view.text}</span>
  )
}

type ResultRow = { id: number; cells: CellValue[] }

function resultColumns(columns: DataColumn[]): DataTableColumn<ResultRow>[] {
  return columns.map((column, index) => ({
    id: `${index}:${column.name}`,
    header: column.name,
    cell: (row) => <ResultCell value={row.cells[index]} column={column} />,
  }))
}

const importIcon = <DatabaseZap aria-hidden />
const mb = 1024 * 1024

const importLabels = {
  dropTitle: "Drop a SQLite file here",
  dropActiveTitle: "Release to add it",
  choose: "Choose a file",
  limits: () => "One SQLite file, up to 200 MB",
  summary: (done: number, total: number) => `${done} of ${total} added`,
  cancel: "Cancel",
  done: "Done",
}

const sampleImport: DropZoneItem[] = [
  { id: "i1", name: "recipes-export.sqlite", size: 18 * mb, status: "uploading", progress: 0.4 },
]

interface ImportButtonProps {
  info: DataImport
  items: DropZoneItem[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onFiles: (files: File[]) => void
  onClear: () => void
}

function ImportButton({ info, items, open, onOpenChange, onFiles, onClear }: ImportButtonProps) {
  const trigger = useMemo(
    () => (
      <Button>
        {importIcon}
        {info.buttonLabel}
      </Button>
    ),
    [info.buttonLabel],
  )
  return (
    <UploadDialog
      open={open}
      onOpenChange={onOpenChange}
      trigger={trigger}
      destination={info.destination}
      accept={databaseAccept}
      maxFiles={1}
      maxSize={200 * mb}
      items={items}
      labels={{ ...importLabels, title: info.dialogTitle }}
      onUpload={onFiles}
      onCancel={onClear}
      onDone={onClear}
    />
  )
}

function ColumnRow({ column }: { column: DataColumn }) {
  const label = useMemo(
    () => (
      <span className="inline-flex max-w-full min-w-0 items-center gap-1 font-mono text-xs text-foreground">
        {column.primaryKey ? <KeyRound aria-label="Primary key" className="size-3.5 shrink-0 text-warn" /> : null}
        <span className="min-w-0 truncate" title={column.name}>
          {column.name}
        </span>
      </span>
    ),
    [column.name, column.primaryKey],
  )
  const value = useMemo(
    () => (
      <span className="inline-flex max-w-full min-w-0 flex-wrap items-center justify-end gap-1">
        <Tag mono>{column.declaredType ?? column.type}</Tag>
        {column.type === "json" ? <Tag tone="primary">json</Tag> : null}
        {column.notNull ? <span className="text-muted-foreground">NOT NULL</span> : null}
      </span>
    ),
    [column],
  )
  return <KeyValueRow label={label} value={value} />
}

interface DataInspectorProps {
  config: DataPageConfig
  stack: DataStack
  file: string
  tableName: string
  table: DataTable
  cell: GridCell
  view: DataView
  copied: boolean
  onCopy: (text: string) => void
}

function DataInspector({ config, stack, file, tableName, table, cell, view, copied, onCopy }: DataInspectorProps) {
  const column = table.columns[cell.col]
  const value = table.data[cell.row]?.[cell.col]
  const text = column ? cellCopyText(value ?? null, column, utc, "stored") : null
  const copyAction = useMemo(
    () => (
      <CopyButton
        copied={copied}
        copyLabel="Copy value"
        copiedLabel="Copied"
        disabled={text === null}
        onClick={() => {
          if (text !== null) onCopy(text)
        }}
      />
    ),
    [copied, text, onCopy],
  )
  return (
    <div className="min-w-0">
      <InspectorGroup title={column ? `Cell · ${column.name}, row ${cell.row + 1}` : "Cell"}>
        <InspectorBox>
          <ValueViewer
            column={view === "data" ? column : undefined}
            value={view === "data" ? value : undefined}
            timeZone="UTC"
            actions={copyAction}
            blobPreview={isImageBlob(value) ? blobPreview : undefined}
          />
        </InspectorBox>
      </InspectorGroup>
      <InspectorGroup title={`Columns · ${tableName}`}>
        <KeyValueList>
          {table.columns.map((c) => (
            <ColumnRow key={c.name} column={c} />
          ))}
        </KeyValueList>
      </InspectorGroup>
      <InspectorGroup title="Indexes">
        <InspectorBox>
          {table.indexes?.length ? (
            table.indexes.map((x) => (
              <div
                key={x.name}
                className="min-w-0 truncate font-mono text-xs"
                title={`${x.name} (${x.columns.join(", ")})`}
              >
                {x.name} ({x.columns.join(", ")})
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-foreground">None</div>
          )}
        </InspectorBox>
      </InspectorGroup>
      <InspectorGroup title="File">
        <KeyValueList>
          <KeyValueRow label="Size" value={stack.files.find((f) => f.name === file)?.size ?? "—"} />
          <KeyValueRow label="Journal" value="WAL" />
          {config.fileRows(stack, file).map(([label, v]) => (
            <KeyValueRow key={label} label={label} value={v} />
          ))}
        </KeyValueList>
      </InspectorGroup>
      {config.extra?.(stack, file)}
    </div>
  )
}

function MainColumn({
  info,
  onFiles,
  over,
  error,
  onDismissError,
  children,
}: {
  info: DataImport | undefined
  onFiles: (accepted: File[], rejected: Rejection<File>[]) => void
  over?: boolean
  error?: string
  onDismissError: () => void
  children: ReactNode
}) {
  if (!info) return <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
  return (
    <DataDropTarget
      className="flex-1"
      title={info.dropTitle}
      description={info.dropDescription}
      maxSize={200 * mb}
      over={over}
      error={error}
      onDismissError={onDismissError}
      onFiles={onFiles}
    >
      {children}
    </DataDropTarget>
  )
}

function DataPage({
  config,
  start,
  view: initialView = "data",
  loading = false,
  importing = false,
  dropping,
  dropError: initialDropError,
  startCell = firstCell,
}: DataPageProps) {
  const stacks = config.groups.flatMap((g) => g.stacks)
  const [stackId, setStackId] = useState(start[0])
  const [file, setFile] = useState(start[1])
  const [table, setTable] = useState(start[2])
  const [view, setView] = useState<DataView>(initialView)
  const [cell, setCell] = useState<GridCell>(startCell)
  const [query, setQuery] = useState("")
  const [widths, setWidths] = useState<Record<string, readonly number[]>>({})
  const [copied, setCopied] = useState<string | null>(null)
  const [imports, setImports] = useState<DropZoneItem[]>(importing ? sampleImport : [])
  const [importOpen, setImportOpen] = useState(importing)
  const [dropError, setDropError] = useState(initialDropError)
  const stack = stacks.find((s) => s.id === stackId) ?? stacks[0]
  const tables = stack ? config.tables(stack) : {}
  const names = Object.keys(tables)
  const current = tables[table] ?? tables[names[0] ?? ""]
  const tableName = tables[table] ? table : (names[0] ?? "")
  const fileCount = stacks.reduce((n, s) => n + s.files.length, 0)
  const q = query.trim().toLowerCase()

  const cellKey = `${stackId}/${file}/${table}/${cell.row}/${cell.col}`
  const copyCell = useCallback((_text: string) => setCopied(cellKey), [cellKey])
  const addFiles = (files: File[]) => {
    const first = files[0]
    if (!first) return
    setImports([{ id: first.name, name: first.name, size: first.size, status: "done" }])
    setImportOpen(true)
  }

  const dropFiles = (accepted: File[], rejected: Rejection<File>[]) => {
    const refused = rejected[0]
    setDropError(
      accepted.length === 0 && refused && config.import ? config.import.dropRejected(refused.file.name) : undefined,
    )
    addFiles(accepted)
  }

  const pick = (next: DataStack) => {
    setStackId(next.id)
    setFile(next.files[0]?.name ?? "")
    setTable(Object.keys(config.tables(next))[0] ?? "")
    setCell({ row: 0, col: 1 })
  }

  const inspector = useMemo(() => {
    const found = config.groups.flatMap((g) => g.stacks).find((s) => s.id === stackId) ?? config.groups[0]?.stacks[0]
    if (!found) return undefined
    const all = config.tables(found)
    const name = all[table] ? table : (Object.keys(all)[0] ?? "")
    const shown = all[name]
    if (!shown) return undefined
    return (
      <DataInspector
        config={config}
        stack={found}
        file={file}
        tableName={name}
        table={shown}
        cell={cell}
        view={view}
        copied={copied === cellKey}
        onCopy={copyCell}
      />
    )
  }, [config, stackId, file, table, cell, view, copied, cellKey, copyCell])
  if (!stack) return null

  return (
    <PageShell
      section={config.section}
      subtitle={config.subtitle}
      status={`${stacks.length} ${config.unit} · ${fileCount} databases`}
      inspector={inspector}
      inspectorLabel="Cell and table"
    >
      <div className="flex h-full min-h-0 min-w-0">
        <div className="flex w-75 min-w-0 shrink-0 flex-col border-e border-border bg-background">
          <div className="flex min-h-9.5 min-w-0 items-center border-b border-border px-3 py-1.5">
            <Input
              type="search"
              variant="search"
              aria-label={config.filterLabel}
              placeholder={config.filterLabel}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              start={searchIcon}
              className="flex-1"
            />
          </div>
          <div className="grid min-h-0 min-w-0 flex-1 content-start gap-6 overflow-y-auto px-4.5 pt-6.5 pb-4">
            {config.groups.map((group) => {
              const shown = group.stacks.filter(
                (s) => !q || s.name.toLowerCase().includes(q) || s.files.some((f) => f.name.includes(q)),
              )
              const files = shown.reduce((n, s) => n + s.files.length, 0)
              return (
                <section key={group.key} aria-label={group.label} className="grid min-w-0 gap-2">
                  <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-muted-foreground">
                    {group.status ? <StatusDot status={group.status} label={group.statusLabel ?? null} /> : null}
                    <span className="min-w-0 flex-1 truncate">{group.label}</span>
                    <span className="font-medium tabular-nums">{files} files</span>
                  </div>
                  {group.note ? <p className="-mt-0.5 text-xs text-muted-foreground">{group.note}</p> : null}
                  {shown.length ? (
                    <DatabaseStackGrid>
                      {shown.map((s) => (
                        <DatabaseStack
                          key={s.id}
                          name={s.name}
                          description={s.description}
                          icon={s.icon}
                          files={s.files}
                          selected={s.id === stack.id}
                          onClick={() => pick(s)}
                        />
                      ))}
                    </DatabaseStackGrid>
                  ) : (
                    <p className="text-sm text-muted-foreground">No matches</p>
                  )}
                </section>
              )
            })}
          </div>
        </div>
        <MainColumn
          info={config.import}
          onFiles={dropFiles}
          over={dropping}
          error={dropError}
          onDismissError={() => setDropError(undefined)}
        >
          <div className="flex min-h-9.5 min-w-0 flex-wrap items-center gap-2.5 border-b border-border px-3 py-1.5">
            <span aria-hidden className="grid min-w-5 shrink-0 place-items-center [&>svg]:size-4">
              {stack.icon}
            </span>
            <div className="me-1.5 grid min-w-0 flex-1 leading-tight">
              <b className="truncate font-mono text-sm font-semibold" title={file}>
                {file}
              </b>
              <span className="truncate font-mono text-2xs text-muted-foreground" title={config.path(stack, file)}>
                {config.path(stack, file)}
              </span>
            </div>
            {config.import ? (
              <ImportButton
                info={config.import}
                items={imports}
                open={importOpen}
                onOpenChange={setImportOpen}
                onFiles={addFiles}
                onClear={() => setImports([])}
              />
            ) : null}
            <SegmentedControl
              aria-label="Database view"
              value={view}
              onValueChange={(v) => setView(v === "schema" || v === "sql" ? v : "data")}
            >
              <SegmentedControlItem value="data">Data</SegmentedControlItem>
              <SegmentedControlItem value="schema">Schema</SegmentedControlItem>
              <SegmentedControlItem value="sql">SQL</SegmentedControlItem>
            </SegmentedControl>
          </div>
          {stack.files.length > 1 ? (
            <FileTabs label="Database files" files={stack.files} value={file} onValueChange={setFile} />
          ) : null}
          <div className="border-b border-border px-3 py-2.5">
            <TableChips
              label="Tables"
              tables={names.map((n) => ({ name: n, rowCount: tables[n]?.rows }))}
              value={tableName}
              onValueChange={(n) => {
                setTable(n)
                setCell({ row: 0, col: Math.min(1, (tables[n]?.columns.length ?? 1) - 1) })
              }}
            />
          </div>
          {current && view === "data" ? (
            <DataGrid
              className="min-h-0 flex-1"
              label={`${tableName} rows`}
              columns={current.columns}
              rows={current.data}
              total={current.rows}
              activeCell={cell}
              onActiveCellChange={setCell}
              onRangeChange={fn()}
              resizable
              columnWidths={widths[`${stack.id}/${file}/${tableName}`]}
              onColumnWidthsChange={(next) => setWidths({ ...widths, [`${stack.id}/${file}/${tableName}`]: next })}
              resizeLabel={(column) => `Resize ${column.name}`}
              onCopyCell={copyCell}
              copied={copied === cellKey}
              copyLabel="Copy cell"
              copiedLabel="Copied"
              timeZone="UTC"
              values="stored"
              loading={loading}
            />
          ) : null}
          {current && view === "schema" ? (
            <div className="min-h-0 flex-1 overflow-y-auto px-4.5 py-4">
              <SchemaCards
                headingAs="h2"
                tables={names.map((n) => ({
                  name: n,
                  rowCount: tables[n]?.rows,
                  columns: tables[n]?.columns ?? [],
                  indexes: tables[n]?.indexes,
                }))}
              />
            </div>
          ) : null}
          {current && view === "sql" ? (
            <div className="grid min-h-0 flex-1 content-start gap-3 overflow-y-auto px-4.5 py-4">
              <SqlConsole
                defaultQuery={config.sql(stack)}
                onRun={fn()}
                note={config.sqlNote}
                result={{ rowCount: Math.min(4, current.data.length), durationMs: 3 }}
              />
              <div className="squircle min-w-0 overflow-hidden rounded-xl border border-border bg-surface">
                <DataTable
                  label="Query result"
                  layout="table"
                  columns={resultColumns(current.columns.slice(0, 3))}
                  rows={current.data.slice(0, 4).map((cells, id) => ({ id, cells: cells.slice(0, 3) }))}
                  getRowId={(row) => String(row.id)}
                />
              </div>
            </div>
          ) : null}
        </MainColumn>
      </div>
    </PageShell>
  )
}

export { DataPage }
