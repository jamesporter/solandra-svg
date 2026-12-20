import { describe, expect, it } from "vitest"
import { SolandraSvg } from "../svg"
import { Attributes } from "../attributes"
import { parseXml } from "./helpers/xml"

const square = (s: SolandraSvg) =>
  s.path(new Attributes().fill(0, 100, 50)).rect([0.5, 0.5], 0.5, 0.5)

describe("imageSrc", () => {
  it("preserves Unicode, literal percent escapes and gradient references", () => {
    const s = new SolandraSvg(300, 120)
    s.linearGradient("sky").stop(0, 210, 80, 60).stop(1, 340, 80, 65)
    s.text("雪 & café #1 + %20", s.meta.center, s.A.fillGradient("sky"))

    const url = new URL(s.imageSrc())
    expect(url.hash).toBe("")
    const svg = decodeURIComponent(url.pathname.split(",")[1])
    const [, text] = parseXml(svg).children
    expect(text.text).toBe("雪 &amp; café #1 + %20")
    expect(text.attributes.style).toBe("fill:url(#sky);")
  })

  it("URI-encodes the SVG by default", () => {
    const s = new SolandraSvg(100, 100, 1)
    square(s)

    const src = s.imageSrc()
    expect(src.startsWith("data:image/svg+xml;utf8,")).toBe(true)
    expect(
      decodeURIComponent(src.slice("data:image/svg+xml;utf8,".length)),
    ).toBe(s.image)
  })

  it("only escapes hashes when encode is false", () => {
    const s = new SolandraSvg(100, 100, 1)
    square(s)

    const src = s.imageSrc(false)
    // The fill is a hex colour, so the '#' must be escaped to stay a valid URI.
    expect(src).not.toContain("#")
    expect(src).toContain("%23FF0000")
    expect(src).toContain("<svg")
  })
})

describe("groupWithId", () => {
  it("restores the parent after an error in a nested group", () => {
    const s = new SolandraSvg(100, 100)
    const error = new Error("interrupted")
    s.groupWithId("parent", () => {
      expect(() =>
        s.groupWithId("child", () => {
          s.text("before", [0, 0])
          throw error
        }),
      ).toThrow(error)
      s.text("after", [0, 0])
    })
    s.text("outside", [0, 0])

    const root = parseXml(s.image)
    expect(root.children.map((el) => el.tag)).toEqual(["g", "text"])
    const [parent, outside] = root.children
    expect(outside.text).toBe("outside")
    expect(parent.children.map((el) => el.tag)).toEqual(["g", "text"])
    expect(parent.children[0].children[0].text).toBe("before")
    expect(parent.children[1].text).toBe("after")
  })

  it("wraps its contents in a g element with the given id", () => {
    const s = new SolandraSvg(100, 100, 1)
    s.groupWithId("layer-1", () => {
      s.path().moveTo([0, 0]).lineTo([1, 1])
    })

    expect(s.image).toMatchInlineSnapshot(`
      "<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" width="100" height="100">
        <g id="layer-1">
          <path d="M 0 0 L 1 1" />
        </g>
      </svg>"
    `)
  })

  it("nests paths created inside it, not at the top level", () => {
    const s = new SolandraSvg(100, 100, 1)
    s.groupWithId("a", () => {
      s.path().moveTo([0, 0]).lineTo([1, 1])
    })
    s.path().moveTo([0, 1]).lineTo([1, 0])

    expect(s.elements).toHaveLength(2)
  })
})

describe("clonePath", () => {
  it("adds an independent copy to the drawing", () => {
    const s = new SolandraSvg(100, 100, 1)
    const original = s.path().moveTo([0, 0]).lineTo([0.5, 0.5])
    const copy = s.clonePath(original)

    expect(s.elements).toHaveLength(2)
    expect(copy).not.toBe(original)
    expect(copy.string(0)).toBe(original.string(0))

    copy.lineTo([1, 1])
    expect(original.segments).toHaveLength(2)
    expect(copy.segments).toHaveLength(3)
  })

  it("can replace the attributes on the copy", () => {
    const s = new SolandraSvg(100, 100, 1)
    const original = s
      .path(new Attributes().id("original"))
      .moveTo([0, 0])
      .lineTo([1, 1])
    const copy = s.clonePath(original, new Attributes().id("copy"))

    expect(copy.string(0)).toContain(`id="copy"`)
    expect(original.string(0)).toContain(`id="original"`)
  })

  it("clones into the current group", () => {
    const s = new SolandraSvg(100, 100, 1)
    const original = s.path().moveTo([0, 0]).lineTo([1, 1])
    s.groupWithId("g", () => {
      s.clonePath(original)
    })

    expect(s.elements).toHaveLength(2)
    expect(s.image).toContain('<g id="g">')
  })
})

describe("path presets", () => {
  it("filledPath defaults to opaque black fill", () => {
    const s = new SolandraSvg(100, 100, 1)
    s.filledPath().moveTo([0, 0]).lineTo([1, 1])

    expect(s.image).toContain(`style="fill:#000000; fill-opacity:1;"`)
  })

  it("cutPath and creasePath differ only in stroke lightness", () => {
    const cut = new SolandraSvg(100, 100, 1)
    cut.cutPath().moveTo([0, 0]).lineTo([1, 1])

    const crease = new SolandraSvg(100, 100, 1)
    crease.creasePath().moveTo([0, 0]).lineTo([1, 1])

    expect(cut.image).toContain("stroke:#999999")
    expect(crease.image).toContain("stroke:#E6E6E6")
    expect(cut.image.replace("#999999", "#E6E6E6")).toBe(crease.image)
  })

  it("both presets round their caps and joins and accept overrides", () => {
    const s = new SolandraSvg(100, 100, 1)
    s.cutPath((a) => a.strokeWidth(0.01))
      .moveTo([0, 0])
      .lineTo([1, 1])

    const out = s.image
    expect(out).toContain("stroke-linecap:round")
    expect(out).toContain("stroke-linejoin:round")
    expect(out).toContain("stroke-width:0.01")
    expect(out).not.toContain("stroke-width:0.005")
  })

  it("presets are added to the current group", () => {
    const s = new SolandraSvg(100, 100, 1)
    s.groupWithId("cuts", () => {
      s.cutPath().moveTo([0, 0]).lineTo([1, 1])
      s.creasePath().moveTo([0, 1]).lineTo([1, 0])
    })

    expect(s.elements).toHaveLength(1)
    expect(s.image.match(/<path/g)).toHaveLength(2)
  })
})
