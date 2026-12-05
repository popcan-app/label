import { CAN_FONTS } from "@popcan/can"

export interface FontLoader {
  load: (font: string) => Promise<unknown>
}

export interface FontsStore {
  subscribe: (notify: () => void) => () => void
  ready: () => boolean
}

export function createFontsStore(loader: () => FontLoader | null): FontsStore {
  let loaded = false
  let loading = false
  const listeners = new Set<() => void>()
  const start = () => {
    const fonts = loader()
    if (loading || loaded || !fonts) return
    loading = true
    void Promise.allSettled(CAN_FONTS.map((font) => fonts.load(font))).then(() => {
      loading = false
      loaded = true
      for (const listener of listeners) listener()
    })
  }
  return {
    subscribe: (notify) => {
      listeners.add(notify)
      start()
      return () => listeners.delete(notify)
    },
    ready: () => loaded,
  }
}

export const canFonts = createFontsStore(() =>
  typeof document !== "undefined" && "fonts" in document ? document.fonts : null,
)

export function fontsNotReady(): boolean {
  return false
}
