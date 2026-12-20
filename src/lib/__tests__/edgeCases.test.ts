import { describe, expect, it } from "vitest"
import { Attributes } from "../attributes"
import { Path } from "../path"
import { SolandraSvg } from "../svg"
import { parsePathData } from "./helpers/pathData"

describe("OkLCH colours", () => {
  it("omit the alpha component when none is given", () => {
    expect(new Attributes().fillOklch(0.7, 0.15, 180).string).toContain(
      "fill:oklch(0.7 0.15 180)",
    )
    expect(new Attributes().strokeOklch(0.4, 0.1, 20).string).toContain(
      "stroke:oklch(0.4 0.1 20)",
    )
  })

  it("apply the alpha as documented for each property", () => {
    // fill embeds the alpha in the colour value...
    expect(new Attributes().fillOklch(0.7, 0.15, 180, 0.25).string).toContain(
      "fill:oklch(0.7 0.15 180 / 25%)",
    )
    // ...while stroke sets it as a separate stroke-opacity declaration.
    const stroke = new Attributes().strokeOklch(0.4, 0.1, 20, 0.5).string
    expect(stroke).toContain("stroke:oklch(0.4 0.1 20)")
    expect(stroke).toContain("stroke-opacity:0.5")
  })
})

describe("Path.clone copies every kind of segment", () => {
  const original = () =>
    new Path(new Attributes().id("source"))
      .moveTo([0.1, 0.1])
      .lineTo([0.2, 0.2])
      .curveTo([0.3, 0.3], { curveSize: 0.5, polarity: -1 })
      .arcTo([0.4, 0.4], { rX: 0.2, rY: 0.1, largeArc: true })
      .close()

  it("reproduces the same path data", () => {
    const source = original()
    const copy = source.clone()

    expect(copy.segments.map((s) => s.kind)).toEqual([
      "move",
      "line",
      "cubicCurve",
      "arc",
      "close",
    ])
    expect(copy.string(0)).toBe(source.string(0))
  })

  it("copies the points and configs rather than sharing them", () => {
    const source = original()
    const copy = source.clone()

    for (let i = 0; i < source.segments.length; i++) {
      const from = source.segments[i]
      const to = copy.segments[i]
      expect(to).toEqual(from)
      expect(to).not.toBe(from)
      if (from.kind !== "close" && to.kind !== "close") {
        expect(to.to).not.toBe(from.to)
      }
    }
  })

  it("does not let a mutated clone affect the original", () => {
    const source = original()
    const before = source.string(0)
    const copy = source.clone()

    copy.map((segment) =>
      segment.kind === "line" ? { kind: "line", to: [0.9, 0.9] } : segment,
    )
    copy.segments.push({ kind: "close" })

    expect(source.string(0)).toBe(before)
    expect(copy.string(0)).not.toBe(before)
  })

  it("clones the attributes too, unless replacements are given", () => {
    const source = original()
    const copy = source.clone()
    copy.configureAttributes((a) => a.id("copy"))

    expect(source.string(0)).toContain(`id="source"`)
    expect(copy.string(0)).toContain(`id="copy"`)

    const replaced = source.clone(new Attributes().id("replaced"))
    expect(replaced.string(0)).toContain(`id="replaced"`)
  })
})

describe("path building edge cases", () => {
  it("chaikin on a path with nothing to smooth leaves it alone", () => {
    const single = new Path(Attributes.empty).moveTo([0, 0])
    expect(single.chaikin(3).segments).toEqual([{ kind: "move", to: [0, 0] }])

    const pair = new Path(Attributes.empty).moveTo([0, 0]).lineTo([1, 1])
    expect(pair.chaikin(3).segments).toEqual([
      { kind: "move", to: [0, 0] },
      { kind: "line", to: [1, 1] },
    ])
  })

  it("chaikin on an empty path is a no-op", () => {
    const path = new Path(Attributes.empty)
    expect(path.chaikin().segments).toEqual([])
  })

  it("regularPolygon returns to its starting point", () => {
    const path = new Path(Attributes.empty).regularPolygon([0.5, 0.5], 5, 0.2)
    const points = path.segments.map((s) => (s.kind === "close" ? null : s.to))

    expect(points).toHaveLength(6)
    expect(points[5]![0]).toBeCloseTo(points[0]![0], 10)
    expect(points[5]![1]).toBeCloseTo(points[0]![1], 10)
  })

  it("an ellipse is four arcs back to where it started", () => {
    const path = new Path(Attributes.empty).ellipse([0.5, 0.5], 0.4, 0.2)
    const commands = parsePathData(path.string(0).match(/d="([^"]*)"/)![1])

    expect(commands.map((c) => c.command)).toEqual(["M", "A", "A", "A", "A"])
    expect(commands[4].args[5]).toBeCloseTo(commands[0].args[0], 10)
    expect(commands[4].args[6]).toBeCloseTo(commands[0].args[1], 10)
  })
})

describe("drawing edge cases", () => {
  it("renders an empty drawing as an empty svg element", () => {
    const s = new SolandraSvg(100, 100, 1)
    expect(s.image).toBe(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" width="100" height="100">\n\n</svg>`,
    )
  })

  it("renders an empty group", () => {
    const s = new SolandraSvg(100, 100, 1)
    s.groupWithId("empty", () => {})
    expect(s.image).toContain(`<g id="empty">\n  </g>`)
  })

  it("restores the enclosing group after a nested one closes", () => {
    const s = new SolandraSvg(100, 100, 1)
    s.groupWithId("outer", () => {
      s.groupWithId("inner", () => {
        s.path().moveTo([0, 0]).lineTo([1, 1])
      })
      // This path belongs to "outer", not "inner".
      s.path().moveTo([1, 0]).lineTo([0, 1])
    })
    s.path().moveTo([0, 0]).lineTo([0.5, 0.5])

    expect(s.elements).toHaveLength(2)
    const outer = s.elements[0] as { children: unknown[] }
    expect(outer.children).toHaveLength(2)
  })

  it("build and withRandomOrder work on an iteration that yields nothing", () => {
    const s = new SolandraSvg(100, 100, 1)
    const config = { minX: 0, maxX: -1, minY: 0, maxY: -1 }

    expect(s.build(s.forGrid, config, (p) => p)).toEqual([])
    let calls = 0
    s.withRandomOrder(s.forGrid, config, () => calls++)
    expect(calls).toBe(0)
  })

  it("range with n = 0 emits only the starting value, not NaN", () => {
    const s = new SolandraSvg(100, 100, 1)
    const inclusive: number[] = []
    s.range({ from: 2, to: 5, n: 0 }, (n) => inclusive.push(n))
    expect(inclusive).toEqual([2])

    const exclusive: number[] = []
    s.range({ from: 2, to: 5, n: 0, inclusive: false }, (n) => exclusive.push(n))
    expect(exclusive).toEqual([])
  })

  it("uniformRandomInt rejects an empty exclusive range", () => {
    const s = new SolandraSvg(100, 100, 1)
    expect(() =>
      s.uniformRandomInt({ from: 3, to: 3, inclusive: false }),
    ).toThrow(RangeError)
  })

  it("proportionately rejects a zero or negative total", () => {
    const s = new SolandraSvg(100, 100, 1)
    expect(() => s.proportionately([])).toThrow(RangeError)
    expect(() => s.proportionately([[0, () => 1]])).toThrow(RangeError)
    expect(() => s.proportionately([[-1, () => 1]])).toThrow(RangeError)
  })
})
