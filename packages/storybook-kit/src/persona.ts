import type { Persona } from "@popcan/ui"

export const samplePersona: Persona = {
  name: "Alex Example",
  emails: [
    { id: "e1", label: "Home", value: "alex@example.com" },
    { id: "e2", label: "Shopping", value: "shopper@example.net" },
  ],
  phones: [{ id: "p1", label: "Mobile", value: "+1 555 0134" }],
  addresses: [
    {
      id: "a1",
      label: "Home",
      street: "221B Example Street, apt 4",
      postalCode: "10115",
      city: "Testville",
      country: "Exampleland",
    },
  ],
  birthday: "1990-04-12",
  birthdaySensitive: true,
  extra: [
    { id: "x1", label: "Door code", value: "4410", sensitive: true },
    { id: "x2", label: "Courier note", value: "Ring twice, leave with the neighbour at 3" },
  ],
}

export const emptyPersona: Persona = { name: "", emails: [], phones: [], addresses: [] }
