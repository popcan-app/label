import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Dialog } from "../dialog"
import { CardView } from "./card-view"
import { EntryTypePicker } from "./entry-type-picker"
import { addressText, personaCount, personaFieldKey, removeById, updateById, type Persona } from "./persona"
import { emptyPersona, samplePersona } from "@popcan/storybook-kit"
import { PersonaView } from "./persona-view"
import { RiskAcceptBody } from "./risk-accept-dialog"
import {
  cardDigits,
  cardLast4,
  groupCardNumber,
  isCardExpired,
  maskCardNumber,
  parseCardExpiry,
  vaultKindLabels,
  vaultKinds,
} from "./vault"
import { VaultKindIcon } from "./vault-kind-icon"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const hostile = "<img src=x onerror=alert(1)>‮gpj.exe"

describe("card helpers", () => {
  test("digits, last four, grouping and mask", () => {
    expect(cardDigits("0000 1111-2222 4242")).toBe("0000111122224242")
    expect(cardDigits("9".repeat(40))).toHaveLength(19)
    expect(cardLast4("0000 1111 2222 4242")).toBe("4242")
    expect(cardLast4("4242")).toBe("")
    expect(groupCardNumber("0000111122224242")).toBe("0000 1111 2222 4242")
    expect(groupCardNumber("000011112")).toBe("0000 1111 2")
    expect(maskCardNumber("0000 1111 2222 4242")).toBe("•••• 4242")
    expect(maskCardNumber("")).toBe("••••")
  })

  test.each([
    ["08/29", { month: 8, year: 2029 }],
    ["8 / 2031", { month: 8, year: 2031 }],
    ["13/29", null],
    ["00/29", null],
    ["0829", null],
    ["08/2", null],
    [hostile, null],
  ] as const)("parseCardExpiry(%j)", (text, expected) => {
    expect(parseCardExpiry(text)).toEqual(expected)
  })

  test("isCardExpired compares by month in UTC", () => {
    const now = Date.UTC(2026, 11, 4)
    expect(isCardExpired({ month: 11, year: 2026 }, now)).toBe(true)
    expect(isCardExpired({ month: 12, year: 2026 }, now)).toBe(false)
    expect(isCardExpired({ month: 1, year: 2027 }, now)).toBe(false)
    expect(isCardExpired({ month: 1, year: 2020 }, Number.NaN)).toBe(false)
  })
})

describe("persona helpers", () => {
  test("addressText joins the filled parts", () => {
    expect(
      addressText({ id: "a", street: "1 Sample Road", postalCode: "10115", city: "Testville", country: " " }),
    ).toBe("1 Sample Road, 10115 Testville")
  })

  test("field keys, updates and counts", () => {
    expect(personaFieldKey("name")).toBe("name")
    expect(personaFieldKey("emails", "e1")).toBe("emails:e1")
    expect(updateById(samplePersona.emails, "e1", { value: "new@example.com" })[0]?.value).toBe("new@example.com")
    expect(removeById(samplePersona.emails, "e1")).toHaveLength(1)
    expect(personaCount(samplePersona)).toBe(8)
    expect(personaCount(emptyPersona)).toBe(0)
  })
})

describe("note kind", () => {
  test("is a vault kind with a label and an icon", () => {
    expect(vaultKinds).toContain("note")
    expect(vaultKindLabels.note).toBe("Note")
    expect(html(<VaultKindIcon kind="note" />)).toContain('data-kind="note"')
  })
})

const masks = (markup: string) => markup.match(/data-state="masked"[\s\S]*?<\/span>/g)

describe("PersonaView", () => {
  test("masks sensitive fields and shows the rest", () => {
    const markup = html(<PersonaView persona={samplePersona} onCopy={() => {}} />)
    expect(markup).toContain('data-state="view"')
    expect(markup).toContain("alex@example.com")
    expect(markup).not.toContain("4410")
    expect(markup).not.toContain("1990-04-12")
    expect(markup).toContain('aria-label="Copy Home"')
    expect(markup.match(/data-slot="secret-value"/g)?.length).toBe(2)
  })

  test("masks hide the length of sensitive values", () => {
    const short: Persona = { ...samplePersona, emails: [], phones: [], addresses: [], name: "A" }
    const persona = (value: string): Persona => ({
      ...short,
      extra: [{ id: "d", label: "PIN", value, sensitive: true }],
    })
    expect(masks(html(<PersonaView persona={persona("1234")} />))?.length).toBeGreaterThan(0)
    expect(masks(html(<PersonaView persona={persona("1234")} />))).toEqual(
      masks(html(<PersonaView persona={persona("1234567890")} />)),
    )
  })

  test("edit mode renders inputs, add buttons and errors", () => {
    const markup = html(
      <PersonaView
        persona={samplePersona}
        editing
        onChange={() => {}}
        onAdd={() => {}}
        errors={{ "emails:e2": "Not an email" }}
      />,
    )
    expect(markup).toContain('data-state="edit"')
    expect(markup).toContain('type="email"')
    expect(markup).toContain('type="tel"')
    expect(markup).toContain('type="date"')
    expect(markup).toContain("Add email")
    expect(markup).toContain("Not an email")
    expect(markup).toContain('aria-invalid="true"')
  })

  test("edit mode without onChange is read only", () => {
    expect(html(<PersonaView persona={samplePersona} editing />)).toMatch(/<input[^>]*disabled=""/)
  })

  test("empty persona says so", () => {
    expect(html(<PersonaView persona={emptyPersona} labels={{ empty: "Nothing here" }} />)).toContain("Nothing here")
  })

  test("escapes hostile values", () => {
    const persona: Persona = {
      name: hostile,
      emails: [{ id: "e", label: hostile, value: hostile }],
      phones: [],
      addresses: [],
    }
    expect(html(<PersonaView persona={persona} />)).not.toContain("<img src=x")
    expect(html(<PersonaView persona={persona} editing onChange={() => {}} />)).not.toContain("<img src=x")
  })
})

describe("CardView", () => {
  const card = {
    name: "Everyday debit",
    brand: "Debit",
    number: "0000 1111 2222 4242",
    holder: "ALEX EXAMPLE",
    expiry: "08/29",
    cvc: "123",
  }

  test("masks the number and CVC until revealed", () => {
    const markup = html(<CardView {...card} />)
    expect(markup).toContain("•••• 4242")
    expect(markup).not.toContain("0000 1111")
    expect(markup).not.toContain(">123<")
    expect(markup).toContain('aria-label="Debit card ending in 4242"')
  })

  test("reveals on request and marks expiry", () => {
    const markup = html(<CardView {...card} expiry="01/26" now={Date.UTC(2026, 11, 4)} defaultRevealed />)
    expect(markup).toContain("0000 1111 2222 4242")
    expect(markup).toContain("Expired")
    expect(markup).toContain('data-expired="true"')
  })

  test("escapes hostile holder and brand", () => {
    expect(html(<CardView {...card} holder={hostile} brand={hostile} />)).not.toContain("<img src=x")
  })
})

describe("EntryTypePicker", () => {
  test("renders radio cards with kind icons and the end slot", () => {
    const markup = html(
      <EntryTypePicker
        label="Entry type"
        defaultValue="card"
        options={[
          { kind: "password", label: "Login" },
          { kind: "card", label: "Bank card", end: <span>At your risk</span> },
        ]}
      />,
    )
    expect(markup).toContain('role="radiogroup"')
    expect(markup).toContain('aria-label="Entry type"')
    expect(markup.match(/role="radio"/g)?.length).toBe(2)
    expect(markup).toContain('data-kind="card"')
    expect(markup).toContain("At your risk")
    expect(markup).toMatch(/aria-checked="true"[^>]*data-state="checked"|data-state="checked"[^>]*aria-checked="true"/)
  })

  test("zero options renders an empty group", () => {
    expect(html(<EntryTypePicker label="Entry type" options={[]} />)).not.toContain('role="radio"')
  })
})

describe("RiskAcceptDialog", () => {
  test("the accept button starts disabled behind an unticked checkbox", () => {
    const markup = html(
      <Dialog open>
        <RiskAcceptBody
          risksTitle="What agents could do"
          risks={["Read the number", hostile]}
          acknowledgement="I understand"
          acceptLabel="Keep the card"
          cancelLabel="Cancel"
          disabledReason="Tick the box to continue."
          accepting={false}
          onAccept={() => {}}
        />
      </Dialog>,
    )
    expect(markup).toContain('role="checkbox"')
    expect(markup).toContain('aria-checked="false"')
    expect(markup).toMatch(
      /<button[^>]*disabled=""[^>]*aria-describedby="[^"]+"[^>]*>(?:(?!<\/button>).)*Keep the card/,
    )
    expect(markup).toContain("Tick the box to continue.")
    expect(markup).not.toContain("<img src=x")
  })

  test("caps the list of risks", () => {
    const markup = html(
      <Dialog open>
        <RiskAcceptBody
          risks={Array.from({ length: 50 }, (_, index) => `risk ${index}`)}
          acknowledgement="I understand"
          acceptLabel="Keep"
          cancelLabel="Cancel"
          accepting={false}
          onAccept={() => {}}
        />
      </Dialog>,
    )
    expect(markup.match(/<li/g)?.length).toBe(12)
  })
})
