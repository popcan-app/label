import { describe, expect, test } from "bun:test"
import { cn } from "./utils"

describe("cn", () => {
  test("keeps the custom type steps beside a text colour", () => {
    expect(cn("text-label text-muted-foreground")).toBe("text-label text-muted-foreground")
    expect(cn("text-body text-foreground")).toBe("text-body text-foreground")
    expect(cn("text-md text-primary")).toBe("text-md text-primary")
    expect(cn("text-title text-foreground")).toBe("text-title text-foreground")
  })

  test("lets a later type step replace an earlier one", () => {
    expect(cn("text-sm", "text-label")).toBe("text-label")
    expect(cn("text-body", "text-xs")).toBe("text-xs")
    expect(cn("text-xs", "text-title")).toBe("text-title")
  })

  test("keeps a named elevation apart from a shadow colour", () => {
    expect(cn("shadow-float", "shadow-primary")).toBe("shadow-float shadow-primary")
    expect(cn("shadow-raise", "shadow-float")).toBe("shadow-float")
    expect(cn("shadow-sm", "shadow-dialog")).toBe("shadow-dialog")
  })

  test("merges the in-between radius steps with the scale", () => {
    expect(cn("rounded-xl", "rounded-lg-plus")).toBe("rounded-lg-plus")
    expect(cn("rounded-md-plus", "rounded-md")).toBe("rounded-md")
    expect(cn("rounded-lg", "rounded-sm-plus")).toBe("rounded-sm-plus")
    expect(cn("rounded-md", "rounded-2xs")).toBe("rounded-2xs")
  })
})
