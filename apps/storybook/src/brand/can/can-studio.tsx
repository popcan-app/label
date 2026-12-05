import "@fontsource/unbounded/600.css"
import "@fontsource/unbounded/700.css"
import "@fontsource/inter/400.css"
import "@fontsource/inter/500.css"
import "@fontsource/inter/600.css"
import "@fontsource/inter/700.css"
import {
  Button,
  cn,
  Field,
  InspectorGroup,
  Input,
  KeyValueList,
  KeyValueRow,
  LoadError,
  Meter,
  ScrollArea,
  SegmentedRow,
  SwitchRow,
} from "@popcan/ui"
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react"
import {
  chooseColor,
  clampState,
  chooseFlavour,
  COLORS,
  DEFAULT_STATE,
  FLAVOURS,
  ICON_IDS,
  ICON_NAMES,
  ICONS,
  LID_IDS,
  LIDS,
  LIMITS,
  type CanState,
  type FlavourChoice,
  type IconFinish,
  type IconGround,
  type LabelFinish,
  type LidId,
  type TabFinish,
} from "./catalog"
import { drawFlatIcon } from "./flat-icon"
import { canFonts, fontsNotReady } from "./fonts"
import { createCanScene, WebGLUnavailableError, type CanScene, type CanView } from "./scene"
import { createSurface } from "./surface"
import { paintFlavourThumb, THUMB_SCRATCH_SIZE, THUMB_SIZE } from "./textures"
import { formatSerial, nextSerial, serialDraft, tierName, WEAR_MAX, wearPlan } from "./wear"

export interface CanStudioProps {
  initialState?: Partial<CanState>
  className?: string
}

const VIEWS: readonly { value: CanView; label: string }[] = [
  { value: "lid", label: "Lid" },
  { value: "three", label: "Three quarter" },
  { value: "side", label: "Side" },
  { value: "under", label: "Under" },
]

const GROUNDS: readonly { value: IconGround; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "color", label: "Can colour" },
]

const FINISHES: readonly { value: IconFinish; label: string }[] = [
  { value: "gloss", label: "Gloss" },
  { value: "matte", label: "Matte" },
]

const LABEL_FINISHES: readonly { value: LabelFinish; label: string }[] = [
  { value: "soft", label: "Soft-touch" },
  { value: "gloss", label: "Gloss" },
]

const TABS: readonly { value: TabFinish; label: string }[] = [
  { value: "color", label: "Can colour" },
  { value: "metal", label: "Bare metal" },
]

const LID_OPTIONS: readonly { value: LidId; label: string }[] = LID_IDS.map((id) => ({
  value: id,
  label: LIDS[id].name,
}))

const CHOICES: readonly { id: FlavourChoice; name: string }[] = [
  { id: "solid", name: "Plain" },
  ...FLAVOURS.map((f) => ({ id: f.id, name: f.name })),
]

const PREVIEW_SIZES = [64, 40, 24] as const
const PREVIEW_CLASS = { 64: "size-16", 40: "size-10", 24: "size-6" } as const

function isOption<T extends string>(options: readonly { value: T }[], value: string): value is T {
  return options.some((o) => o.value === value)
}

function subscribeReducedMotion(notify: () => void): () => void {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)")
  query.addEventListener("change", notify)
  return () => query.removeEventListener("change", notify)
}

function readReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function readReducedMotionOnServer(): boolean {
  return false
}

interface FailureStore {
  subscribe: (notify: () => void) => () => void
  get: () => boolean
  fail: () => void
}

function createFailureStore(): FailureStore {
  let failed = false
  const listeners = new Set<() => void>()
  return {
    subscribe: (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    get: () => failed,
    fail: () => {
      if (failed) return
      failed = true
      for (const notify of listeners) notify()
    },
  }
}

function notFailed(): boolean {
  return false
}

let thumbScratch: HTMLCanvasElement | null = null

function sharedThumbScratch(): HTMLCanvasElement {
  thumbScratch ??= createSurface(THUMB_SCRATCH_SIZE.width, THUMB_SCRATCH_SIZE.height)
  return thumbScratch
}

function pixelRatio(): number {
  return Math.min(window.devicePixelRatio || 1, 3)
}

function FlatIconCanvas({
  state,
  size,
  className,
  ...props
}: { state: CanState; size: number } & ComponentProps<"canvas">) {
  const ref = useRef<HTMLCanvasElement>(null)
  const fonts = useSyncExternalStore(canFonts.subscribe, canFonts.ready, fontsNotReady)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    canvas.dataset.fonts = fonts ? "ready" : "loading"
    const draw = () => drawFlatIcon(canvas, size || canvas.clientWidth || 200, { ...state, dpr: pixelRatio() })
    draw()
    if (size) return undefined
    let width = canvas.clientWidth
    const ro = new ResizeObserver(() => {
      if (canvas.clientWidth === width) return
      width = canvas.clientWidth
      draw()
    })
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [state, size, fonts])
  return <canvas ref={ref} className={cn("block", className)} {...props} />
}

function FlavourThumb({ choice, color }: { choice: FlavourChoice; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    paintFlavourThumb(canvas, choice, color, sharedThumbScratch())
  }, [choice, color])
  return (
    <canvas
      ref={ref}
      width={THUMB_SIZE.width}
      height={THUMB_SIZE.height}
      aria-hidden
      className="block aspect-4/3 w-full rounded-md bg-muted"
    />
  )
}

function ToggleGroup({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const id = useId()
  return (
    <div className="grid min-w-0 gap-1.5">
      <span id={id} className="min-w-0 text-sm font-medium">
        {label}
      </span>
      <div role="group" aria-labelledby={id} className={cn("min-w-0", className)}>
        {children}
      </div>
    </div>
  )
}

const pressable =
  "rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"

function CanStudio({ initialState, className }: CanStudioProps) {
  const [state, setState] = useState<CanState>(() => clampState({ ...DEFAULT_STATE, ...initialState }))
  const [plainColor, setPlainColor] = useState(() =>
    state.flavour === "solid" ? state.color : (COLORS[0]?.hex ?? DEFAULT_STATE.color),
  )
  const [serialText, setSerialText] = useState(() => String(state.serial))
  const [failure] = useState(createFailureStore)
  const failed = useSyncExternalStore(failure.subscribe, failure.get, notFailed)
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, readReducedMotionOnServer)
  const stageRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<CanScene | null>(null)
  const currentState = useEffectEvent(() => state)
  const currentReducedMotion = useEffectEvent(() => reducedMotion)
  const fontsReady = useSyncExternalStore(canFonts.subscribe, canFonts.ready, fontsNotReady)

  useEffect(() => {
    const host = hostRef.current
    const container = stageRef.current
    if (!host || !container) return undefined
    const canvas = document.createElement("canvas")
    canvas.className = "block size-full touch-none"
    host.append(canvas)
    let scene: CanScene
    try {
      scene = createCanScene({ canvas, container, state: currentState(), reducedMotion: currentReducedMotion() })
    } catch (error) {
      canvas.remove()
      if (error instanceof WebGLUnavailableError) {
        failure.fail()
        return undefined
      }
      throw error
    }
    sceneRef.current = scene
    return () => {
      sceneRef.current = null
      scene.dispose()
      canvas.remove()
    }
  }, [failure])

  useEffect(() => {
    if (fontsReady) sceneRef.current?.refreshFonts()
  }, [fontsReady])

  useEffect(() => {
    sceneRef.current?.set(state)
  }, [state])

  useEffect(() => {
    sceneRef.current?.setReducedMotion(reducedMotion)
  }, [reducedMotion])

  const plan = wearPlan(state.serial)

  const update = (patch: Partial<CanState>) => setState((s) => ({ ...s, ...patch }))
  const fly = (view: CanView) => sceneRef.current?.fly(view)

  return (
    <div
      data-slot="can-studio"
      className={cn(
        "grid min-h-dvh min-w-0 grid-cols-1 bg-background text-foreground md:h-dvh md:grid-cols-[minmax(0,1fr)_360px]",
        className,
      )}
    >
      <div
        ref={stageRef}
        aria-label="Popcan can, 3D view"
        role="region"
        className="relative isolate min-h-[60dvh] min-w-0 overflow-hidden bg-radial from-surface to-background md:min-h-0"
      >
        {failed ? (
          <div className="absolute inset-0 grid place-items-center p-4 pb-28">
            <LoadError title="No 3D view" description="This view needs WebGL, which this browser has turned off." />
          </div>
        ) : (
          <div
            ref={hostRef}
            role="img"
            aria-label="3D model of a Popcan can. Drag to turn, scroll or pinch to zoom."
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 grid min-w-0 justify-items-center gap-2 p-4">
          <div
            role="group"
            aria-label="Camera"
            className="pointer-events-auto flex max-w-full min-w-0 flex-wrap justify-center gap-2"
          >
            {VIEWS.map((view) => (
              <Button key={view.value} size="sm" disabled={failed} onClick={() => fly(view.value)}>
                {view.label}
              </Button>
            ))}
          </div>
          <p className="min-w-0 text-center text-xs text-muted-foreground">
            Drag to turn · scroll or pinch to zoom · double-click to reset
          </p>
        </div>
      </div>

      <ScrollArea label="Can settings" className="min-h-0 border-border bg-surface max-md:border-t md:border-s">
        <div className="grid min-w-0">
          <header className="grid min-w-0 gap-1.5 border-b border-border px-4 py-4">
            <h1 className="min-w-0 font-heading text-xl font-semibold">Popcan can</h1>
            <p className="min-w-0 text-sm text-muted-foreground">
              The app icon as a real can. Everything you change here is printed, stamped and cut into the model.
            </p>
          </header>

          <InspectorGroup title="App icon">
            <div className="flex min-w-0 flex-wrap items-end gap-3.5">
              <FlatIconCanvas
                state={state}
                size={0}
                role="img"
                aria-label="Flat app icon"
                className="size-50 max-w-full"
              />
              <div className="flex items-end gap-3">
                {PREVIEW_SIZES.map((size) => (
                  <FlatIconCanvas key={size} state={state} size={size} aria-hidden className={PREVIEW_CLASS[size]} />
                ))}
              </div>
            </div>
            <SegmentedRow
              label="Icon background"
              options={GROUNDS}
              value={state.ground}
              onValueChange={(value) => {
                if (isOption(GROUNDS, value)) update({ ground: value })
              }}
            />
            <SegmentedRow
              label="Icon finish"
              options={FINISHES}
              value={state.finish}
              onValueChange={(value) => {
                if (isOption(FINISHES, value)) update({ finish: value })
              }}
            />
          </InspectorGroup>

          <InspectorGroup title="Label">
            <ToggleGroup label="Flavour" className="grid grid-cols-3 gap-2">
              {CHOICES.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={state.flavour === choice.id}
                  onClick={() =>
                    setState((s) => (choice.id === "solid" ? chooseColor(s, plainColor) : chooseFlavour(s, choice.id)))
                  }
                  className={cn(
                    pressable,
                    "grid min-w-0 gap-1.5 bg-surface p-1.5 text-start text-xs font-semibold inset-ring inset-ring-border",
                    "not-disabled:hover:bg-hover aria-pressed:inset-ring-2 aria-pressed:inset-ring-foreground",
                  )}
                >
                  <FlavourThumb choice={choice.id} color={choice.id === "solid" ? plainColor : ""} />
                  <span className="min-w-0 truncate px-0.5" title={choice.name}>
                    {choice.name}
                  </span>
                </button>
              ))}
            </ToggleGroup>
            <SegmentedRow
              label="Label finish"
              options={LABEL_FINISHES}
              value={state.labelFinish}
              onValueChange={(value) => {
                if (isOption(LABEL_FINISHES, value)) update({ labelFinish: value })
              }}
            />
            <ToggleGroup label="Plain fill colour" className="flex flex-wrap gap-2">
              {COLORS.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  aria-label={swatch.name}
                  title={swatch.name}
                  aria-pressed={state.flavour === "solid" && state.color === swatch.hex}
                  onClick={() => {
                    setPlainColor(swatch.hex)
                    setState((s) => chooseColor(s, swatch.hex))
                  }}
                  style={{ backgroundColor: swatch.hex }}
                  className={cn(
                    pressable,
                    "size-7 rounded-full inset-ring inset-ring-border aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-foreground",
                  )}
                />
              ))}
            </ToggleGroup>
          </InspectorGroup>

          <InspectorGroup title="Printing">
            <Field label="Printed on the side">
              <Input
                value={state.text}
                maxLength={LIMITS.text}
                spellCheck={false}
                autoComplete="off"
                className="[&_input]:uppercase"
                onChange={(event) => update({ text: event.target.value.slice(0, LIMITS.text) })}
              />
            </Field>
            <Field label="Stamped on the lid">
              <Input
                value={state.lidText}
                maxLength={LIMITS.lidText}
                spellCheck={false}
                autoComplete="off"
                className="[&_input]:uppercase"
                onChange={(event) => update({ lidText: event.target.value.slice(0, LIMITS.lidText) })}
              />
            </Field>
            <Field label="Printed on the bottom">
              <Input
                value={state.bottomText}
                maxLength={LIMITS.bottomText}
                spellCheck={false}
                autoComplete="off"
                className="[&_input]:uppercase"
                onChange={(event) => update({ bottomText: event.target.value.slice(0, LIMITS.bottomText) })}
              />
            </Field>
          </InspectorGroup>

          <InspectorGroup title="Metal">
            <ToggleGroup label="Cut into the tab" className="flex flex-wrap gap-2">
              {ICON_IDS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  aria-label={ICON_NAMES[icon]}
                  title={ICON_NAMES[icon]}
                  aria-pressed={state.icon === icon}
                  onClick={() => update({ icon })}
                  className={cn(
                    pressable,
                    "grid size-9 place-items-center bg-surface text-foreground inset-ring inset-ring-border",
                    "not-disabled:hover:bg-hover aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:inset-ring-foreground",
                  )}
                >
                  <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
                    <path d={ICONS[icon]} />
                  </svg>
                </button>
              ))}
            </ToggleGroup>
            <SegmentedRow
              label="Tab"
              options={TABS}
              value={state.tab}
              onValueChange={(value) => {
                if (isOption(TABS, value)) update({ tab: value })
              }}
            />
            <SegmentedRow
              label="Lid"
              options={LID_OPTIONS}
              value={state.lid}
              onValueChange={(value) => {
                if (isOption(LID_OPTIONS, value)) update({ lid: value })
              }}
            />
          </InspectorGroup>

          <InspectorGroup title="Wear">
            <Field
              label="Serial number"
              description="Every can is a little different. The number picks its scratches and dents."
            >
              <Input
                value={serialText}
                inputMode="numeric"
                maxLength={16}
                spellCheck={false}
                autoComplete="off"
                className="tabular-nums"
                onChange={(event) => {
                  const draft = serialDraft(event.target.value)
                  setSerialText(draft.text)
                  if (draft.serial !== null) update({ serial: draft.serial })
                }}
                onBlur={() => setSerialText(String(state.serial))}
              />
            </Field>
            <Button
              className="justify-self-start"
              onClick={() => {
                const serial = nextSerial(state.serial)
                setSerialText(String(serial))
                update({ serial })
              }}
            >
              Another can
            </Button>
            <KeyValueList role="status" aria-live="polite">
              <KeyValueRow label="Can" value={formatSerial(plan.serial)} mono />
              <KeyValueRow label="Condition" value={tierName(plan.tier)} />
              <KeyValueRow label="Wear" value={plan.float.toFixed(4)} mono />
            </KeyValueList>
            <Meter
              value={plan.float}
              max={WEAR_MAX}
              label="Wear level"
              valueText={`${tierName(plan.tier)}, wear ${plan.float.toFixed(4)}`}
              tone="primary"
            />
          </InspectorGroup>

          <InspectorGroup>
            <SwitchRow label="Turn slowly" checked={state.spin} onCheckedChange={(spin) => update({ spin })} />
          </InspectorGroup>
        </div>
      </ScrollArea>
    </div>
  )
}

export { CanStudio }
