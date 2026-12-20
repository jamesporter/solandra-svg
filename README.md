# Solandra SVG

Draw generative art in JavaScript or TypeScript. Solandra builds SVG paths, text and gradients with **zero runtime dependencies**. Use the same drawing code in a browser or in Node.js.

[Try the live sketch](https://solandra-svg.netlify.app/) · [API reference](https://solandra-svg.netlify.app/api) · [npm](https://www.npmjs.com/package/solandra-svg)

## Make your first SVG

In a project folder with Node.js installed, run

```sh
npm install solandra-svg
```

Save this as `ribbon.mjs` and run `node ribbon.mjs`. Open the resulting `ribbon.svg` in your browser.

```js
import { writeFileSync } from "node:fs"
import { SolandraSvg } from "solandra-svg"

const s = new SolandraSvg(800, 500, 42)
s.times(40, (i) => {
  const t = i / 40
  const y = 0.1 + 0.425 * t
  const bend = 0.85 - t + s.random() * 0.08
  s.strokedPath(a => a.stroke(195 + 150 * t, 80, 48))
    .moveTo([0.06, y])
    .cubicTo([0.38, bend], [0.62, 0.625 - bend], [0.94, y])
})

writeFileSync("ribbon.svg", s.image)
```

![Forty coloured curves cross to form a ribbon](./examples/ribbon.svg)

Try changing **42** to **43** and run the script again. The third argument is a seed. It sets the sequence returned by `s.random()`, so changing it shifts the curves. To reproduce a drawing, keep the same seed, dimensions, library version and order of random calls. Leave the seed out for a new variation each time.

## Where do points go?

Points are `[x, y]` pairs. Start at the top left and move right for positive x or down for positive y. The drawing is always **one unit wide**. Its height is the pixel height divided by the pixel width. On an 800 × 500 canvas, a distance of `0.1` is 80 pixels on either axis.

![An 800 by 500 canvas runs from 0,0 to 1,0.625 with centre 0.5,0.3125](./examples/coordinates.svg)

Use `s.meta.center` and `s.meta.bottom` to position shapes on any canvas. In the ribbon, `moveTo` sets the starting point. `cubicTo` takes two control points and the endpoint. The control points bend the line without moving its ends.

## Show a drawing on the web

### Browser

Paste this into the entry file of a project using Vite or another JavaScript bundler. The `imageSrc()` method produces a data URL for an image element. Use `s.image` when you need the SVG markup itself.

```js
import { SolandraSvg } from "solandra-svg"

const s = new SolandraSvg(480, 300, 42)
s.strokedPath().regularPolygon(s.meta.center, 6, 0.25)

const image = new Image()
image.alt = "A hexagon"
image.src = s.imageSrc()
document.body.append(image)
```

### React

Save this component as `Dots.jsx` and render `<Dots seed={7} />`. A fresh drawing with a fixed seed gives the same result on each render.

```jsx
import { SolandraSvg } from "solandra-svg"

export default function Dots({ seed = 42 }) {
  const s = new SolandraSvg(480, 300, seed)
  s.times(30, () => {
    s.path(s.A.fill(210, 80, 50, 0.5)).ellipse(s.randomPoint(), 0.08, 0.08)
  })
  return <img src={s.imageSrc()} alt="A scatter of blue dots" />
}
```

## Sketch gallery

Each link opens a complete Node.js example. Copy it into the named file and run it in the folder where you installed Solandra.

| Rotated ellipses | Seeded tiles | Single-pen plot |
| --- | --- | --- |
| ![Gold rosette](./examples/rosette.svg) | ![Colourful quarter circles](./examples/tiles.svg) | ![Nested squares](./examples/plot.svg) |
| [rosette.mjs](./examples/rosette.mjs) | [tiles.mjs](./examples/tiles.mjs) | [plot.mjs](./examples/plot.mjs) |

### Draw with a pen plotter

1. Run `node plot.mjs` and import `plot.svg` into your plotter software.
2. Lock the aspect ratio and set the width to 150 mm. The outer square sits 15 mm inside the canvas on each side.
3. Preview the pen travel and check that the page fits your machine. Test with one pen before adding layers.

The example uses `strokedPath()` for unfilled outlines. A pen follows each path once regardless of the displayed stroke width. To organise multiple colours, put each pen's paths inside a separate `s.groupWithId("pen-1", () => { ... })`.

## Angles and inputs

Use radians for all geometry, including `rotate`, `skewX`, `skewY` and the
`xAxisRotation` option on `arcTo`. Solandra converts to degrees when writing
SVG. HSL and OKLCH colour hues use degrees.

```ts
const style = s.A.stroke(210, 80, 50).noFill().transform(s.T.skewX(Math.PI / 12))
s.path(style).moveTo([0.1, 0.2]).arcTo([0.7, 0.5], {
  rX: 0.4, rY: 0.2, xAxisRotation: Math.PI / 4,
})
```

Invalid numeric inputs raise a `RangeError`. Path and text coordinates are
checked when rendering because they can change after creation.
Text and attributes replace invalid XML characters with U+FFFD.

- Use positive, finite canvas dimensions and non-negative integer counts.
  A zero count visits no cells. An inclusive `range` with zero steps still
  visits the starting value.
- Supply a non-empty array to `sample` or to `samples` when drawing at least
  one item. Integer ranges must contain at least one possible result.
- Use probabilities, opacity and gradient offsets between 0 and 1. Weights
  must be non-negative and have a positive, finite total.
- `poisson` accepts rates from 0 through 1,000,000. Its running time grows
  with the rate.

## More resources

- [Annotated examples for LLMs](./llm.md)
- [Release history and migration notes](./CHANGELOG.md)
- [Source on GitHub](https://github.com/jamesporter/solandra-svg)

## Develop the library and site

Use Node 26 (see `.nvmrc`) and the pnpm version in `package.json`. These tools are only needed for working on the repository.

```sh
pnpm install --frozen-lockfile
pnpm start
```

Run the release checks locally with

```sh
pnpm audit
pnpm test:coverage
pnpm lint
pnpm build
pnpm build:package
pnpm verify:package
```

`pnpm test` starts vitest in watch mode; `pnpm test:run` runs it once without
coverage.

## Testing

The library's tests live in `src/lib/__tests__` and are layered:

- **Unit tests** per module (`path`, `attributes`, `transforms`, `svg*`,
  `vectors`, `noise`, …) covering documented behaviour and error cases.
- **Output validity** (`svgValidity.test.ts`) parses every rendered drawing as
  XML and every `d` attribute as SVG path data, across a range of seeds, so
  malformed markup or `NaN` coordinates fail the suite. The strict parsers used
  for this are in `__tests__/helpers` and are themselves tested.
- **Property tests** (`properties.test.ts`) check the laws the geometry helpers
  obey over hundreds of generated inputs, drawn from the library's own seeded
  RNG so failures are reproducible.
- **Distribution tests** (`randomDistributions.test.ts`) check the shape of the
  randomness helpers' distributions, not just their ranges.
- **Public API** (`publicApi.test.ts`) pins the package's export surface.
- **Golden files** (`regression.test.ts`) render representative sketches to
  `.svg` files under `__tests__/__snapshots__`. These can be opened in a
  browser, so a change to what the library draws is a reviewable diff. Update
  them with `pnpm test:run -u` and check the results before committing.

Coverage of `src/lib` is enforced at 100% (statements, branches, lines and
functions); anything genuinely unreachable carries a `v8 ignore` comment
explaining why.

## Design

Solandra-SVG applies the core, relevant bits of [Solandra](https://github.com/jamesporter/solandra) to SVG for static renders. It supports HTML-ish concepts (classes, ids), groups and layers, and focuses on generative art and pen-plotting workflows. Output is an SVG string (or data URI) suitable for the browser, a sketchbook preview, or an `.svg` file.

## Publishing

```bash
pnpm build:package  # generates ./package
pnpm verify:package # smoke-test the built ESM + CJS artifacts
cd package
npm publish
```
