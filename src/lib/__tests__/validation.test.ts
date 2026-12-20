import { describe, expect, it, vi } from "vitest"
import { Attributes, Group, SolandraSvg, Transform, c, scaler, v } from "../index"
import { parsePathData } from "./helpers/pathData"
import { findAll, parseXml } from "./helpers/xml"

const drawing = () => new SolandraSvg(800, 600, 42)

describe("drawing boundaries", () => {
  it.each([0, -1, NaN, Infinity, -Infinity])("rejects dimension %s", (n) => {
    expect(() => new SolandraSvg(n, 100)).toThrow(/width/)
    expect(() => new SolandraSvg(100, n)).toThrow(/height/)
  })

  it("requires representable viewBox dimensions and a finite seed", () => {
    expect(() => new SolandraSvg(Number.MIN_VALUE, 1)).toThrow(RangeError)
    expect(() => new SolandraSvg(1, Number.MIN_VALUE)).toThrow(RangeError)
    expect(() => new SolandraSvg(1, 1, NaN)).toThrow(/seed/)
  })

  it("restores each group and propagates the original callback error", () => {
    const s = drawing()
    const error = new Error("sketch failed")
    const fail = () => {
      throw error
    }
    expect(() =>
      s.groupWithId("outer", () => {
        expect(() => s.groupWithId("inner", fail)).toThrow(error)
        s.text("outer", [0, 0])
        fail()
      }),
    ).toThrow(error)
    const outside = s.text("outside", [0, 0])
    expect(s.elements).toEqual([expect.any(Group), outside])
    const group = s.elements[0] as Group
    expect(group.children).toEqual([
      expect.any(Group),
      expect.objectContaining({ content: "outer" }),
    ])
  })

  it("keeps a repeated curve point finite and preserves the next segment", () => {
    const s = drawing()
    s.path().moveTo([0.5, 0]).curveTo([0.5, 0]).lineTo([1, 1])
    const [path] = findAll(parseXml(s.image), "path")
    expect(parsePathData(path.attributes.d)).toEqual([
      { command: "M", args: [0.5, 0] },
      { command: "C", args: [0.5, 0, 0.5, 0, 0.5, 0] },
      { command: "L", args: [1, 1] },
    ])
  })

  it("checks mutable geometry at render time", () => {
    const s = drawing()
    const p = s.path().moveTo([0, 0]).lineTo([1, 1])
    p.segments[1] = { kind: "line", to: [NaN, 0] }
    expect(() => s.image).toThrow(RangeError)
    expect(() => drawing().text("a", [0, Infinity]).string(0)).toThrow(RangeError)
    const path = () => drawing().path().moveTo([0, 0])
    expect(() => path().arcTo([1, 1], { rX: -1 }).string(0)).toThrow(/rX/)
    expect(() => path().curveTo([1, 1], { twist: NaN }).string(0)).toThrow(/twist/)
  })

  it("rejects impossible shapes and undefined calculations", () => {
    const s = drawing()
    expect(() => s.path().regularPolygon([0, 0], 2, 1)).toThrow(/3 sides/)
    expect(() => s.path().spiral([0, 0], 0, 3)).toThrow(/length/)
    expect(() => s.path().ellipse([0, 0], -1, 1)).toThrow(/width/)
    expect(() => v.normalise([0, 0])).toThrow(/length/)
    expect(() =>
      scaler({ minDomain: 1, maxDomain: 1, minRange: 0, maxRange: 1 }),
    ).toThrow(/domain/)
  })

  it("rejects invalid paints and transforms before changing the builder", () => {
    const s = drawing()
    const a = s.A
    expect(() => a.fill(0, 0, 0, -1)).toThrow(RangeError)
    expect(() => a.stroke(0, NaN, 50)).toThrow(RangeError)
    expect(() => a.fillOklch(0.5, 0.2, Infinity)).toThrow(RangeError)
    expect(() => a.dashArray(1, -1)).toThrow(RangeError)
    expect(() => a.fontWeight(0)).toThrow(RangeError)
    expect(() => a.fontWeight(1001)).toThrow(RangeError)
    expect(() => a.miterLimit(0)).toThrow(RangeError)
    expect(() => a.strokeWidth(-1)).toThrow(RangeError)
    expect(a.string).toBe("")
    expect(a.fontWeight("bold").string).toContain("font-weight:bold")
    expect(() => s.T.skewY(Infinity)).toThrow(/angle/)
    expect(() => s.T.translate(0, NaN)).toThrow(RangeError)
    expect(() => s.radialGradient("sun", { r: -1 })).toThrow(/radius/)
    const gradient = s.linearGradient("sky")
    expect(() => gradient.stop(1.1, 0, 0, 0)).toThrow(/offset/)
    expect(gradient.stops).toEqual([])
  })

  it("replaces invalid XML characters without damaging Unicode or data URIs", () => {
    const s = drawing()
    s.text("🌱\u0000\ud800", [0, 0], s.A.id("a\u0001"))
    expect(s.image).toContain('id="a�">🌱��</text>')
    expect(decodeURIComponent(s.imageSrc())).toContain(s.image)
  })

  it("exposes the fluent builders without deprecated factories", () => {
    expect(Attributes).not.toHaveProperty("of")
    expect(Attributes).not.toHaveProperty("transformOf")
    expect(Transform).not.toHaveProperty("of")
    expect(drawing().A.transform(drawing().T.rotate(Math.PI)).string).toContain("rotate(180)")
  })
})

describe("iteration and sampling", () => {
  it.each([-1, 1.2, NaN, Infinity, 2 ** 53])("rejects count %s before iterating", (n) => {
    const s = drawing()
    const cb = vi.fn()
    expect(() => s.times(n, cb)).toThrow(RangeError)
    expect(() => s.downFrom(n, cb)).toThrow(RangeError)
    expect(() => s.forTiling({ n }, cb)).toThrow(RangeError)
    expect(() => s.forVertical({ n }, cb)).toThrow(RangeError)
    expect(() => s.aroundCircle({ n }, cb)).toThrow(RangeError)
    expect(() => s.range({ n }, cb)).toThrow(RangeError)
    expect(() => s.samples(n, [1])).toThrow(RangeError)
    expect(() => s.path().chaikin(n)).toThrow(RangeError)
    expect(() => c.arrayOf(n, cb)).toThrow(RangeError)
    expect(cb).not.toHaveBeenCalled()
  })

  it("allows empty iterations and rejects invalid bounds", () => {
    const s = drawing()
    const cb = vi.fn()
    s.forTiling({ n: 0 }, cb)
    s.forHorizontal({ n: 0 }, cb)
    s.aroundCircle({ n: 0 }, cb)
    expect(() => s.forMargin(0.4, cb)).toThrow(/margin/)
    expect(() => s.forGrid({ minX: 0, maxX: Infinity, minY: 1, maxY: 1 }, cb)).toThrow(/maxX/)
    expect(() => s.range({ n: 1, to: Infinity }, cb)).toThrow(RangeError)
    expect(cb).not.toHaveBeenCalled()
  })

  it("distinguishes sparse array holes from explicit undefined values", () => {
    expect(() => drawing().sample(new Array<number>(1))).toThrow(/missing/)
    expect(drawing().sample([undefined])).toBeUndefined()
  })

  it("rejects invalid random inputs without consuming a draw", () => {
    const s = drawing()
    expect(() => s.sample([])).toThrow(/empty/)
    expect(() => s.samples(1, [])).toThrow(/empty/)
    expect(s.samples(0, [])).toEqual([])
    expect(() => s.uniformRandomInt({ from: 2, to: 1 })).toThrow(RangeError)
    expect(() => s.uniformRandomInt({ to: 0.5 })).toThrow(RangeError)
    expect(() =>
      s.uniformGridPoint({ minX: 0, maxX: 1, minY: 1, maxY: 0 }),
    ).toThrow(RangeError)
    expect(() => s.gaussian({ sd: -1 })).toThrow(/sd/)
    expect(() => s.doProportion(1.2, () => {})).toThrow(/probability/)
    expect(() => s.proportionately([[2, () => 1], [-1, () => 2]])).toThrow(/weight/)
    expect(s.random()).toBe(drawing().random())
  })

  it.each([-1, NaN, Infinity, 1_000_001])("rejects Poisson rate %s", (rate) => {
    expect(() => drawing().poisson(rate)).toThrow(/lambda/)
  })

  it("samples large Poisson rates reproducibly with the requested mean", () => {
    const a = drawing()
    const b = drawing()
    expect(a.poisson(0)).toBe(0)
    expect(b.poisson(0)).toBe(0)
    for (const rate of [746, 2000.5]) {
      const samples = Array.from({ length: 200 }, () => a.poisson(rate))
      expect(samples).toEqual(samples.map(() => b.poisson(rate)))
      expect(samples.every(Number.isSafeInteger)).toBe(true)
      expect(Math.abs(c.sum(samples) / samples.length - rate)).toBeLessThan(15)
    }
  })
})
