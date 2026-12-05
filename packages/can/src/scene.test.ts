import { describe, expect, test } from "bun:test"
import { DEFAULT_STATE, type CanState, type DirtyParts } from "./catalog"
import {
  FLIGHT_MS,
  VIEWS,
  WebGLUnavailableError,
  cameraPosition,
  createCanScene,
  createRepaintQueue,
  flightAt,
  flightStart,
  sameState,
  type CanView,
} from "./scene"

function fakeFrames() {
  const pending = new Map<number, (now: number) => void>()
  let next = 1
  return {
    pending,
    frames: {
      request: (cb: (now: number) => void) => {
        const id = next++
        pending.set(id, cb)
        return id
      },
      cancel: (id: number) => {
        pending.delete(id)
      },
    },
    run(now = 0) {
      const due = [...pending.values()]
      pending.clear()
      for (const cb of due) cb(now)
    },
  }
}

function recorder() {
  const applied: { state: CanState; dirty: DirtyParts }[] = []
  return { applied, apply: (state: CanState, dirty: DirtyParts) => applied.push({ state, dirty }) }
}

describe("createCanScene", () => {
  test("throws WebGLUnavailableError when no WebGL context can be created", () => {
    const canvas = {
      width: 300,
      height: 150,
      style: {},
      setAttribute: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      getContext: () => null,
    } as unknown as HTMLCanvasElement
    const container = { clientWidth: 400, clientHeight: 300 } as unknown as HTMLElement
    const quiet = console.error
    console.error = () => {}
    try {
      expect(() => createCanScene({ canvas, container, state: DEFAULT_STATE, reducedMotion: false })).toThrow(
        WebGLUnavailableError,
      )
    } finally {
      console.error = quiet
    }
  })
})

describe("views", () => {
  test("cameraPosition follows the page formula for every view", () => {
    for (const name of Object.keys(VIEWS) as CanView[]) {
      const v = VIEWS[name]
      const [x, y, z] = cameraPosition(v)
      expect(x).toBeCloseTo(v.t[0] + v.d * Math.sin(v.p) * Math.sin(v.a), 12)
      expect(y).toBeCloseTo(v.t[1] + v.d * Math.cos(v.p), 12)
      expect(z).toBeCloseTo(v.t[2] + v.d * Math.sin(v.p) * Math.cos(v.a), 12)
      expect(Math.hypot(x - v.t[0], y - v.t[1], z - v.t[2])).toBeCloseTo(v.d, 12)
    }
  })

  test("the three-quarter view sits above and in front of the can", () => {
    const [x, y, z] = cameraPosition(VIEWS.three)
    expect(y).toBeGreaterThan(VIEWS.three.t[1])
    expect(x).toBeGreaterThan(0)
    expect(z).toBeGreaterThan(0)
  })

  test("a flight takes the short way round and lands on the target view", () => {
    const from = { t: [0, 1, 0] as const, d: 4, p: 1, a: 3 }
    const to = { ...VIEWS.three, a: -3 }
    const flight = flightStart(from, to, 1000)
    expect(Math.abs(flight.to.a - from.a)).toBeLessThan(Math.PI)
    const start = flightAt(flight, 1000)
    expect(start.done).toBe(false)
    expect(start.view.a).toBeCloseTo(from.a, 12)
    const mid = flightAt(flight, 1000 + FLIGHT_MS / 2)
    expect(mid.view.d).toBeGreaterThan(from.d)
    expect(mid.view.d).toBeLessThan(to.d)
    const end = flightAt(flight, 1000 + FLIGHT_MS * 2)
    expect(end.done).toBe(true)
    expect(end.view.t).toEqual(to.t)
    expect(end.view.d).toBe(to.d)
    expect(Math.cos(end.view.a)).toBeCloseTo(Math.cos(to.a), 12)
    expect(Math.sin(end.view.a)).toBeCloseTo(Math.sin(to.a), 12)
  })
})

describe("createRepaintQueue", () => {
  test("set with an unchanged state schedules no repaint", () => {
    const f = fakeFrames()
    const r = recorder()
    const q = createRepaintQueue(DEFAULT_STATE, f.frames, r.apply)
    q.set(DEFAULT_STATE)
    q.set({ ...DEFAULT_STATE })
    expect(f.pending.size).toBe(0)
    f.run()
    expect(r.applied).toHaveLength(0)
  })

  test("changes within one frame merge into one repaint of the touched parts", () => {
    const f = fakeFrames()
    const r = recorder()
    const q = createRepaintQueue(DEFAULT_STATE, f.frames, r.apply)
    q.set({ ...DEFAULT_STATE, text: "FIZZ" })
    q.set({ ...DEFAULT_STATE, text: "FIZZ", bottomText: "LOT 7" })
    expect(f.pending.size).toBe(1)
    f.run()
    expect(r.applied).toHaveLength(1)
    expect(r.applied[0]?.dirty).toEqual({ print: true, lid: false, bottom: true, tab: false, wear: false })
    expect(r.applied[0]?.state.bottomText).toBe("LOT 7")
    f.run()
    expect(r.applied).toHaveLength(1)
  })

  test("a material-only change repaints no texture", () => {
    const f = fakeFrames()
    const r = recorder()
    const q = createRepaintQueue(DEFAULT_STATE, f.frames, r.apply)
    q.set({ ...DEFAULT_STATE, tab: "metal", spin: false })
    f.run()
    expect(r.applied[0]?.dirty).toEqual({ print: false, lid: false, bottom: false, tab: false, wear: false })
  })

  test("flush applies the extra parts at once and clears pending ones", () => {
    const f = fakeFrames()
    const r = recorder()
    const q = createRepaintQueue(DEFAULT_STATE, f.frames, r.apply)
    q.set({ ...DEFAULT_STATE, icon: "bolt" })
    q.flush({ lid: true })
    expect(r.applied[0]?.dirty).toEqual({ print: true, lid: true, bottom: false, tab: true, wear: false })
    f.run()
    expect(r.applied[1]?.dirty).toEqual({ print: false, lid: false, bottom: false, tab: false, wear: false })
  })

  test("cancel drops the scheduled frame", () => {
    const f = fakeFrames()
    const r = recorder()
    const q = createRepaintQueue(DEFAULT_STATE, f.frames, r.apply)
    q.set({ ...DEFAULT_STATE, lid: "gold" })
    q.cancel()
    expect(f.pending.size).toBe(0)
  })

  test("sameState compares every field", () => {
    expect(sameState(DEFAULT_STATE, { ...DEFAULT_STATE })).toBe(true)
    expect(sameState(DEFAULT_STATE, { ...DEFAULT_STATE, spin: false })).toBe(false)
    expect(sameState(DEFAULT_STATE, { ...DEFAULT_STATE, ground: "dark" })).toBe(false)
  })
})

describe("wear repaint", () => {
  test("a new serial repaints the print, the lid and the wear, nothing else", () => {
    const f = fakeFrames()
    const r = recorder()
    const q = createRepaintQueue(DEFAULT_STATE, f.frames, r.apply)
    q.set({ ...DEFAULT_STATE, serial: DEFAULT_STATE.serial + 1 })
    f.run()
    expect(r.applied[0]?.dirty).toEqual({ print: true, lid: true, bottom: false, tab: false, wear: true })
  })
})
