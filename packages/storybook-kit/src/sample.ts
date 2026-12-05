export const text = {
  short: "Open",
  long: "Restore the snapshot taken before the update to device image 16.2 and restart",
  unbroken: "device-7f3a9c2e41b84d0f9a6e5c3b2d1f0e9a8b7c6d5e4f3a2b1c",
}

export function many<T>(count: number, make: (index: number) => T): T[] {
  return Array.from({ length: count }, (_, index) => make(index))
}

function finder(x: number, y: number, size: number): boolean | null {
  const corners = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ] as const
  for (const [cx, cy] of corners) {
    const dx = x - cx
    const dy = y - cy
    if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
      return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx > 1 && dx < 5 && dy > 1 && dy < 5)
    }
  }
  return null
}

export function sampleMatrix(size: number, seed: number): boolean[][] {
  let state = seed * 7 + 3
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_cell, x) => {
      const fixed = finder(x, y, size)
      if (fixed !== null) return fixed
      state = (state * 9301 + 49_297) % 233_280
      return state / 233_280 > 0.5
    }),
  )
}

export function sampleBars(count: number, seed: number): number[] {
  let state = seed * 11 + 5
  return Array.from({ length: count }, () => {
    state = (state * 9301 + 49_297) % 233_280
    return 1 + Math.floor((state / 233_280) * 3)
  })
}
