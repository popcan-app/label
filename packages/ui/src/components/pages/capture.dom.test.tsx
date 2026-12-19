import { mount, settle, type Mounted } from "@popcan/storybook-kit/dom"
import { afterEach, describe, expect, mock, test } from "bun:test"
import { act } from "react"
import { Capture, captureLabels } from "./capture"

let mounted: Mounted | undefined

afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  document.body.replaceChildren()
})

async function pick(file: File) {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) throw new Error("no input")
  Object.defineProperty(input, "files", { configurable: true, value: [file] })
  await act(async () => {
    input.dispatchEvent(new Event("change", { bubbles: true }))
  })
  await settle()
}

const status = () => document.querySelector('[data-slot="capture-status"]')?.textContent ?? ""

describe("Capture", () => {
  test("asks the camera for one picture", async () => {
    mounted = await mount(<Capture mode="qr" onPicture={() => {}} />)
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')
    expect(input?.getAttribute("accept")).toBe("image/*")
    expect(input?.getAttribute("capture")).toBe("environment")
    expect(input?.multiple).toBe(false)
    expect(document.querySelector("h3")?.textContent).toBe(captureLabels.titles.qr)
  })

  test("hands over a picture and refuses anything else", async () => {
    const onPicture = mock((file: File) => file.name)
    mounted = await mount(<Capture mode="document" onPicture={onPicture} maxSize={1024} />)
    await pick(new File(["<script>"], "page.html", { type: "text/html" }))
    expect(onPicture).not.toHaveBeenCalled()
    expect(status()).toBe(captureLabels.notPicture)
    await pick(new File([new Uint8Array(2048)], "big.jpg", { type: "image/jpeg" }))
    expect(onPicture).not.toHaveBeenCalled()
    expect(status()).toBe(captureLabels.tooLarge)
    const ok = new File([new Uint8Array(16)], "page.jpg", { type: "image/jpeg" })
    await pick(ok)
    expect(onPicture).toHaveBeenCalledTimes(1)
    expect(onPicture.mock.calls[0]?.[0]).toBe(ok)
    expect(status()).toBe("")
  })

  test("refuses SVG, which can carry script, under any spelling", async () => {
    const onPicture = mock((file: File) => file.name)
    mounted = await mount(<Capture mode="photo" onPicture={onPicture} />)
    for (const type of ["image/svg+xml", "IMAGE/SVG+XML", "image/svg+xml; charset=utf-8"]) {
      await pick(new File(["<svg onload='alert(1)'/>"], "a.svg", { type }))
      expect(onPicture).not.toHaveBeenCalled()
      expect(status()).toBe(captureLabels.notPicture)
    }
    await pick(new File(["<svg/>"], "a.svg", { type: "" }))
    expect(onPicture).not.toHaveBeenCalled()
  })

  test("takes a photo whose browser gave no type when its name says picture", async () => {
    const onPicture = mock((file: File) => file.name)
    mounted = await mount(<Capture mode="photo" onPicture={onPicture} />)
    const heic = new File([new Uint8Array(16)], "IMG_0001.HEIC", { type: "" })
    await pick(heic)
    expect(onPicture).toHaveBeenCalledTimes(1)
    expect(onPicture.mock.calls[0]?.[0]).toBe(heic)
    await pick(new File([new Uint8Array(16)], "notes.txt", { type: "" }))
    expect(onPicture).toHaveBeenCalledTimes(1)
    expect(status()).toBe(captureLabels.notPicture)
  })

  test("takes nothing while sending or disabled", async () => {
    const onPicture = mock((file: File) => file.name)
    mounted = await mount(<Capture mode="photo" status="sending" onPicture={onPicture} />)
    await pick(new File([new Uint8Array(4)], "a.png", { type: "image/png" }))
    expect(onPicture).not.toHaveBeenCalled()
    expect(status()).toBe(captureLabels.sending)
    expect(document.querySelector("button")?.disabled).toBe(true)
  })

  test("shows the result only once it is done", async () => {
    mounted = await mount(<Capture mode="qr" status="done" result="Code 42" onPicture={() => {}} />)
    expect(document.querySelector('[data-slot="capture-result"]')?.textContent).toBe("Code 42")
    expect(document.querySelector("button")?.textContent).toBe(captureLabels.again.qr)
  })

  test("the button after a photo asks for another photo, not a scan", async () => {
    mounted = await mount(<Capture mode="photo" status="done" onPicture={() => {}} />)
    expect(document.querySelector("button")?.textContent).toBe(captureLabels.again.photo)
    expect(captureLabels.again.photo).not.toMatch(/scan/i)
  })
})
