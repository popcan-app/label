import { GlobalRegistrator } from "@happy-dom/global-registrator"
import type { ReactNode } from "react"

if (!GlobalRegistrator.isRegistered) GlobalRegistrator.register({ url: "http://localhost/", width: 1280, height: 800 })
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

const { act } = await import("react")
const { createRoot } = await import("react-dom/client")

export interface Mounted {
  container: HTMLElement
  errors: unknown[]
  rerender: (node: ReactNode) => Promise<void>
  unmount: () => Promise<void>
}

export async function mount(node: ReactNode): Promise<Mounted> {
  const container = document.createElement("div")
  document.body.append(container)
  const errors: unknown[] = []
  const root = createRoot(container, {
    onUncaughtError: (error) => errors.push(error),
    onRecoverableError: (error) => errors.push(error),
  })
  await act(async () => root.render(node))
  return {
    container,
    errors,
    rerender: (next) => act(async () => root.render(next)),
    unmount: async () => {
      await act(async () => root.unmount())
      container.remove()
    },
  }
}

export interface KeyOptions {
  code?: string
  isComposing?: boolean
  shiftKey?: boolean
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
}

export async function press(key: string, options: KeyOptions = {}, target?: Element | null): Promise<void> {
  const element = target ?? document.activeElement ?? document.body
  await act(async () => {
    const down = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options })
    element.dispatchEvent(down)
    element.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true, cancelable: true, ...options }))
    await tick()
  })
}

function tick(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

export async function click(element: Element): Promise<void> {
  await act(async () => {
    const init = { bubbles: true, cancelable: true, button: 0, pointerId: 1, pointerType: "mouse" }
    element.dispatchEvent(new PointerEvent("pointerdown", init))
    element.dispatchEvent(new MouseEvent("mousedown", init))
    if (element instanceof HTMLElement) element.focus()
    element.dispatchEvent(new PointerEvent("pointerup", init))
    element.dispatchEvent(new MouseEvent("mouseup", init))
    element.dispatchEvent(new MouseEvent("click", init))
    await tick()
  })
}

export async function typeInto(input: HTMLInputElement | HTMLTextAreaElement, text: string): Promise<void> {
  await act(async () => {
    Reflect.set(Object.getPrototypeOf(input) as object, "value", text, input)
    input.dispatchEvent(new Event("input", { bubbles: true }))
    await tick()
  })
}

export async function settle(): Promise<void> {
  await act(async () => {
    await tick()
    await tick()
  })
}

export function focused(): Element | null {
  return document.activeElement
}
