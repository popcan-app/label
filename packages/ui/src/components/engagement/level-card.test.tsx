import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { LevelCard } from "./level-card"

describe("LevelCard", () => {
  test("the heading and the ring come from the level props", () => {
    const markup = renderToStaticMarkup(<LevelCard level={4} title="Tinkerer" points={320} nextLevelPoints={500} />)
    expect(markup).toContain("Level 4 · Tinkerer")
    expect(markup).toContain('aria-label="Level 4, 320 of 500 points"')
    expect(markup).toMatch(/>4<\/span>/)
    expect(markup).toContain("320 of 500 points")
  })

  test("another level changes every place it shows", () => {
    const markup = renderToStaticMarkup(<LevelCard level={7} title="Builder" points={10} nextLevelPoints={900} />)
    expect(markup).toContain("Level 7 · Builder")
    expect(markup).not.toContain("Level 4")
  })

  test("garbage numbers and hostile titles stay safe", () => {
    const markup = renderToStaticMarkup(
      <LevelCard level={Number.NaN} title="<img src=x>" points={-5} nextLevelPoints={Number.POSITIVE_INFINITY} />,
    )
    expect(markup).toContain("Level 0 · ")
    expect(markup).not.toContain("<img")
    expect(markup).toContain("0 of 0 points")
  })
})
