# Solandra SVG guide for AI agents

Use `solandra-svg` to generate SVG in JavaScript or TypeScript. It runs in Node.js and browsers without a DOM or runtime dependencies. Import from the package root. The package includes TypeScript declarations.

## Generate your first SVG

Use the project's package manager. In a new project, run `pnpm add solandra-svg`. The equivalents are `npm install solandra-svg` and `yarn add solandra-svg`.

Save this as `rosette.mjs` and run `node rosette.mjs`. Open `rosette.svg` and compare it with the [gallery preview](./examples/rosette.svg). You should see 24 gold and orange ellipses on a dark square.

```js
import { writeFileSync } from "node:fs"
import { SolandraSvg } from "solandra-svg"

const s = new SolandraSvg(600, 600, 7)
s.path(s.A.fill(232, 55, 15)).rect(s.meta.center, 1, 1)

s.times(24, i => {
  const angle = i * Math.PI / 24
  const style = s.A.noFill()
    .stroke(15 + 3 * i, 95, 67)
    .strokeWidth(0.004)
    .transform(s.T.rotate(angle, 0.5, 0.5))
  s.path(style).ellipse(s.meta.center, 0.83, 0.31)
})

writeFileSync("rosette.svg", s.image)
```

For a browser project with a bundler, omit the `node:fs` import and replace the file write with the following code.

```js
const image = new Image()
image.alt = "A rosette of gold and orange ellipses"
image.src = s.imageSrc()
document.body.append(image)
```

In React, create a fresh drawing inside the component and return `<img src={s.imageSrc()} alt="A rosette of gold and orange ellipses" />`. Keep the seed fixed across renders for repeatable output.

## Drawing model

- `new SolandraSvg(width, height, seed?)` takes pixel dimensions. The top left is `[0, 0]`. Coordinates increase rightwards and downwards. The bottom right is `[1, height / width]`. On an 800 × 500 canvas, `s.meta.bottom` is `0.625` and `s.meta.center` is `[0.5, 0.3125]`.
- All lengths use the drawing width as their unit. On that canvas a stroke width of `0.005` is 4 pixels. Use `Point2D` for a TypeScript `[number, number]` tuple.
- `s.path(attributes)`, `s.strokedPath()`, `s.filledPath()` and `s.text(...)` add elements immediately. Later elements paint over earlier ones. Chain methods on the returned object to change it in place.
- Each access to `s.A` creates fresh attributes. `s.path(s.A.fill(210, 80, 50))` sets an HSL fill. `s.strokedPath(a => a.stroke(210, 80, 50))` gives an unfilled outline. HSL saturation and lightness range from 0 to 100. The optional fourth argument is opacity from 0 to 1.
- Each access to `s.T` creates a fresh transform. Geometric angles use radians, including `rotate`, `skewX`, `skewY` and arc rotation. HSL and OKLCH hues use degrees.
- Read **`s.image`** for the finished SVG string. Call **`s.imageSrc()`** for an encoded data URL. Both reflect the drawing at the time you read them.

## TypeScript recipes

Start each recipe with this setup. Keep only the imports you use. Read `s.image` after the recipe runs.

```typescript
import { Attributes, SolandraSvg, v, type Point2D } from "solandra-svg"

const s = new SolandraSvg(600, 600, 42)
```

### Shapes and seeded variation

`rect` and `ellipse` take a centre, full width and full height. Pass `"topLeft"` as the fourth argument to align by the corner. `regularPolygon` takes a centre, side count and radius.

```typescript
s.path(s.A.fill(42, 75, 94)).rect([0, 0], 1, s.meta.bottom, "topLeft")
s.times(25, () => {
  const size = Math.abs(s.gaussian({ mean: 0.16, sd: 0.04 }))
  const hue = s.sample([195, 220, 260])
  s.path(s.A.fill(hue, 80, 45, 0.4)).ellipse(s.randomPoint(), size, size)
})
s.strokedPath().regularPolygon(s.meta.center, 6, 0.35)
```

For reproducible sketches, use the drawing's random helpers and keep the seed, dimensions, library version and order of random calls fixed. Omit the seed for a fresh variation. A random centre can put part of a shape outside the canvas.

### Tiling

`forTiling` passes the top left, size, centre and zero-based index of each tile. The margin surrounds the grid. The default layout has `n` columns and `n` rows. With `type: "square"`, the row count is `Math.floor(n * s.meta.bottom)`.

```typescript
s.forTiling({ n: 5, type: "square", margin: 0.1 }, (_, [width], center, i) => {
  const diameter = width * s.sample([0.4, 0.7, 0.9])
  s.path(s.A.fill(180 + 5 * i, 80, 45)).ellipse(center, diameter, diameter)
})
```

### Lines, arcs and curves

Start a freeform path with `moveTo`. Use `lineTo` for straight segments and `close()` to join the end to the start.

```typescript
s.strokedPath()
  .moveTo([0.1, 0.5])
  .lineTo([0.3, 0.5])
  .arcTo([0.7, 0.5], { rX: 0.2, rY: 0.2, sweep: true })
  .curveTo([0.9, 0.5], { curveSize: 2, polarity: -1 })
```

- `arcTo(to, config?)` defaults the radii to the absolute x and y distances to the endpoint. Supply both radii for a curved arc between points on the same row or column. `xAxisRotation` rotates the ellipse. `largeArc` picks the longer arc. `sweep` defaults to `largeArc` and controls the direction.
- `curveTo(to, config?)` derives the control points. `curveSize` changes the bend and `polarity` flips it between `1` and `-1`.
- For explicit control use `cubicTo(control1, control2, to)` or `quadraticTo(control, to)`.

### Smooth lines through points

`s.build` collects the callback results into an array. `smoothLine` fits a Catmull–Rom spline through the points and emits cubic Bézier segments. Set `closed: true` to join the ends. The default tension is 1 and a tension of 0 gives straight segments.

```typescript
const points = s.build(s.aroundCircle, { n: 7, r: 0.3 }, (at) => at)
s.strokedPath().smoothLine(points, { closed: true })
```

To round corners by cutting across them, use `chaikin(iterations)` on a path made from lines. Here `map` shifts the vertices down before smoothing.

```typescript
const start: Point2D = [0.1, 0.4]
const path = s.strokedPath().moveTo(start)
for (let i = 1; i <= 4; i++) {
  path.lineTo([0.1 + i * 0.2, i % 2 ? 0.15 : 0.65])
}
path
  .map((el) =>
    el.kind === "line" || el.kind === "move"
      ? { ...el, to: v.add(el.to, [0, 0.1]) }
      : el
  )
  .chaikin(3)
```

### Transforms, groups and clones

`s.group(attributes, callback)` applies shared attributes to elements created inside the callback. Translating the group to the canvas centre lets you draw around the local origin. `s.clonePath(path)` adds a copy alongside the original.

```typescript
s.group(Attributes.stroked.transform(s.T.translate(s.meta.center)), () => {
  const petal = s.path().ellipse([0, 0], 0.8, 0.22)
  s.times(5, (i) => {
    const angle = ((i + 1) * Math.PI) / 6
    s.clonePath(petal).configureAttributes((a) =>
      a.stroke(210 + 12 * i, 80, 45).transform(s.T.rotate(angle))
    )
  })
})
```

`rotate(angle)` pivots around the origin. To rotate an individual shape around a point, use `s.T.rotate(angle, x, y)`. For a multi-pen plot, separate the outlines for each pen with `s.groupWithId("pen-1", () => { ... })`. See the [single-pen sketch](./examples/plot.mjs).

### Text and gradients

```typescript
s.linearGradient("sky", { to: [0, 1] })
  .stop(0, 210, 80, 60)
  .stop(1, 340, 80, 55)

s.path(s.A.fillGradient("sky")).rect(s.meta.center, 0.9, 0.5)
s.text(
  "Solandra",
  s.meta.center,
  s.A.fontSize(0.15)
    .textAnchor("middle")
    .dominantBaseline("middle")
    .fill(0, 0, 100)
)
```

- `s.text(content, at, attributes?)` escapes the content. Anchor and baseline control alignment. Set typography with `fontFamily`, `fontWeight`, `fontStyle` and `letterSpacing`.
- Define a gradient once with `s.linearGradient(id, { from, to, units })` or `s.radialGradient(id, { at, r, focus, units })`. Chain `.stop(offset, hue, saturation, lightness, opacity?)`. Apply it with `fillGradient(id)` or `strokeGradient(id)`.
- By default, gradient coordinates are fractions of each shape's bounding box. Use `units: "userSpaceOnUse"` for a gradient spanning the drawing or for horizontal or vertical lines with zero-area bounding boxes.

## Check the result

Render the SVG and inspect it at the requested dimensions. If you get a `RangeError`, check for positive finite canvas dimensions, finite coordinates, non-negative integer counts, non-empty samples and opacity or gradient offsets outside 0–1. Some coordinates are checked only when rendering.

For more methods, see the [API reference](https://solandra-svg.netlify.app/api). Check the installed package's TypeScript declarations and [migration notes](./CHANGELOG.md) when adapting older sketches.
