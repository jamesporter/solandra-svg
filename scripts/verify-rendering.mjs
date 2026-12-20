// Exercise the built library through the same data URLs a browser app uses.
import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import { after, before, test } from "node:test"
import { chromium } from "playwright"
import { SolandraSvg } from "../package/esm/index.js"

let browser
let page

before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
  })
  page = await browser.newPage()
})

after(async () => {
  await browser?.close()
})

async function rasterise(url) {
  return page.evaluate(async (src) => {
    const image = new Image()
    image.src = src
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const ctx = canvas.getContext("2d")
    ctx.drawImage(image, 0, 0)
    const { width, height } = canvas
    const { data } = ctx.getImageData(0, 0, width, height)
    return { width, height, pixels: data }
  }, url)
}

async function render(drawing) {
  const { width, height } = drawing
  const result = await rasterise(drawing.imageSrc())
  assert.deepEqual([result.width, result.height], [width, height])

  // Probe interiors, away from anti-aliased edges. Allow for rounding when
  // Chromium interpolates colours and converts premultiplied alpha to RGBA.
  function pixel(x, y, expected) {
    const offset = (y * width + x) * 4
    const actual = result.pixels.slice(offset, offset + 4)
    assert.ok(
      expected.every((value, i) => Math.abs(value - actual[i]) <= 2),
      `Pixel (${x}, ${y}) expected RGBA [${expected}], got [${actual}]`,
    )
  }
  return { pixel, pixels: result.pixels }
}

const clear = [0, 0, 0, 0]
const red = [255, 0, 0, 255]
const black = [0, 0, 0, 255]

// Vitest checks these files against the generated markup. Chromium checks
// that real sketches still paint something, even if the XML is well formed.
const snapshots = new URL(
  "../src/lib/__tests__/__snapshots__/",
  import.meta.url,
)
for (const name of readdirSync(snapshots).filter((file) =>
  file.endsWith(".svg"),
)) {
  void test(`renders visible content in ${name}`, async () => {
    const svg = readFileSync(new URL(name, snapshots), "utf8")
    const { pixels } = await rasterise(
      `data:image/svg+xml,${encodeURIComponent(svg)}`,
    )
    let painted = 0
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 0) painted++
    }
    assert.ok(painted > 100, `Only ${painted} visible pixels in ${name}`)
  })
}

void test("nested groups transform a circle and composite it over a rectangle", async () => {
  const s = new SolandraSvg(160, 80, 1)
  s.path(s.A.fill(0, 100, 50)).rect([0.5, 0.25], 0.5, 0.4)
  s.group(s.A.transform(s.T.translate(0.75, 0.25)), () => {
    s.group(s.A.fill(240, 100, 50).opacity(0.5), () => {
      s.path().ellipse([0, 0], 0.4, 0.4)
    })
  })

  const { pixel } = await render(s)
  pixel(10, 10, clear)
  pixel(60, 40, red)
  pixel(110, 40, [127, 0, 128, 255])
  pixel(130, 40, [0, 0, 255, 128])
  pixel(145, 65, clear) // outside the circle, inside its bounding box
})

void test("linear and radial gradients interpolate colour and opacity", async () => {
  const s = new SolandraSvg(200, 100, 2)
  s.linearGradient("ramp").stop(0, 0, 100, 50).stop(1, 240, 100, 50)
  s.radialGradient("fade").stop(0, 120, 100, 50).stop(1, 120, 100, 50, 0)
  s.path(s.A.fillGradient("ramp")).rect([0.25, 0.25], 0.5, 0.5)
  s.path(s.A.fillGradient("fade")).rect([0.75, 0.25], 0.5, 0.5)

  const { pixel } = await render(s)
  pixel(24, 50, [192, 0, 63, 255])
  pixel(74, 50, [65, 0, 190, 255])
  pixel(150, 50, [0, 255, 0, 251])
  pixel(175, 50, [0, 255, 0, 125])
  pixel(195, 95, clear)
})

void test("a spline passes through its knots and a repeated point preserves the rest of the stroke", async () => {
  const s = new SolandraSvg(100, 100, 3)
  s.strokedPath((a) => a.strokeWidth(0.06))
    .smoothLine([
      [0.1, 0.5],
      [0.5, 0.2],
      [0.9, 0.5],
    ])
    .curveTo([0.9, 0.5])
    .lineTo([0.9, 0.9])

  const { pixel } = await render(s)
  pixel(10, 50, black)
  pixel(50, 20, black)
  pixel(90, 75, black)
  pixel(50, 50, clear)
})

void test("a dashed stroke uses the gradient in drawing coordinates", async () => {
  const s = new SolandraSvg(100, 160, 4)
  s.linearGradient("ink", { units: "userSpaceOnUse" })
    .stop(0, 0, 100, 50)
    .stop(1, 240, 100, 50)
  s.strokedPath((a) =>
    a
      .strokeGradient("ink")
      .strokeWidth(0.1)
      .lineCap("butt")
      .dashArray(0.2, 0.1),
  )
    .moveTo([0.1, 1.2])
    .lineTo([0.9, 1.2])

  const { pixel } = await render(s)
  pixel(20, 120, [203, 0, 52, 255])
  pixel(35, 120, clear)
  pixel(80, 120, [50, 0, 205, 255])
  pixel(80, 110, clear)
})

void test("escaped text paints both sides of its centre anchor", async () => {
  const s = new SolandraSvg(200, 100, 5)
  s.text(
    "A & B",
    s.meta.center,
    s.A.fontFamily("sans-serif").fontSize(0.12).textAnchor("middle"),
  )

  // Glyphs vary by platform. Check for ink on both sides of the anchor
  // within the expected band, without pinning individual letter shapes.
  const { pixels } = await render(s)
  let left = 0
  let right = 0
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue
    const x = (i / 4) % s.width
    const y = Math.floor(i / 4 / s.width)
    assert.ok(
      x > 40 && x < 160 && y > 20 && y < 60,
      `Unexpected ink at (${x}, ${y})`,
    )
    if (x < 100) left++
    else right++
  }
  assert.ok(
    left > 40 && right > 40,
    `Painted pixels: left ${left}, right ${right}`,
  )
})
