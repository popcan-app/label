export const text = {
  short: "Open",
  long: "Restore the snapshot taken before the update to device image 16.2 and restart",
  unbroken: "device-7f3a9c2e41b84d0f9a6e5c3b2d1f0e9a8b7c6d5e4f3a2b1c",
}

export function many<T>(count: number, make: (index: number) => T): T[] {
  return Array.from({ length: count }, (_, index) => make(index))
}
