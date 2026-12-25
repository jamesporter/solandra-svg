# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0]

First stable release. The library and TypeScript declarations are unchanged
from `1.0.0-rc.1`.

## [1.0.0-rc.1]

### Added

- Chromium checks render the SVG snapshots and verify the built package's
  output for transforms, layering, gradients, dashed strokes, splines and text.
  Run `pnpm verify:rendering` after building the package and installing Chromium.
- Regression tests cover interrupted groups, spline tangents and data URLs
  containing Unicode and gradient references.
- The API reference and annotated examples explain layout, transforms and
  seeded drawings. The README includes instructions for testing the candidate.

## [0.10.0]

### Added

- An interactive quick start with browser, React and Node.js examples, SVG
  downloads, a coordinate guide and three gallery sketches. The package checks
  run the examples and compare the drawings with the published previews.

### Changed

- Redesigned the homepage to show live Solandra sketches on a 3D laptop and
  pen plotter.
- Updated the site and development dependencies, including React, React Router,
  Tailwind CSS, Vite, Vitest and TypeScript. Development uses Node 26 and
  pnpm 12. The published library still has zero runtime dependencies.

### Breaking changes

- Pass radians to `skewX`, `skewY` and `arcTo`'s `xAxisRotation`. Convert old
  values with `degrees * Math.PI / 180`. Colour hues still use degrees.
- Removed `Attributes.of`, `Attributes.transformOf` and `Transform.of`. Use the
  fluent builders, for example `s.A.fill(210, 80, 50).transform(s.T.scale(2))`.
- Removed `UNSTABLE_imageInkscapeReady` and `UNSTABLE_imageSrcInkscapeReady`.
  Use `s.image` and `s.imageSrc()` for standard SVG output with pixel dimensions.
- Invalid dimensions, iteration counts, drawing coordinates, empty sampling
  ranges and invalid distribution parameters now raise `RangeError`. Normalising
  a zero vector and scaling a zero-length domain also raise `RangeError`.

### Fixed

- Large Poisson rates no longer hang. Rates above 1,000,000 are rejected.
- A curve with identical endpoints produces a finite, zero-length cubic.
- A throwing group callback restores its parent and propagates the error.
- HSL saturation and lightness are clamped before converting to RGB.
- Text and attributes replace characters forbidden by XML 1.0 with U+FFFD.

## [0.9.0]

### Fixed

- `aroundCircle` now emits its first point at the top of the circle (angle
  `-π/2`), matching the documented starting angle. Previously every point was
  rotated forward by one step, so the top point was emitted last.
- Hues outside the `0`-`360` range (e.g. `h + 20` on a hue near `350`) now wrap
  correctly instead of collapsing to a flat colour once they were more than one
  turn out. Saturation and lightness outside their documented ranges are clamped,
  so `fill`/`stroke` can no longer emit an invalid hex colour.
- A curve that follows a `close` (which has no destination point of its own) now
  raises a clear error instead of failing inside the curve maths.
- Attribute values are now XML-escaped, so an `id`, `class` or any other
  attribute containing `&`, `<`, `>` or `"` produces valid markup instead of
  output no SVG renderer can parse. Values without those characters are
  unchanged.
- `chaikin` on a path with a single segment no longer duplicates that segment.
  There are no corners to cut with fewer than three segments, so such paths are
  now returned untouched.
- `range` with `n: 0` emitted `NaN` (from an infinite step). It now emits just
  the `from` value when `inclusive` (the default), and nothing otherwise.

### Changed

- Relaxed the development `engines` requirement from `>=25.9.0` to
  `^20.19.0 || >=22.12.0` (matching Vite 8's supported range) so the project can
  be built and tested on maintained LTS releases. The published package has no
  `engines` field and is unaffected.
- CI now reads the Node version from `.nvmrc` (set to `22`) as a single source
  of truth.
- Internal refactoring to remove duplication, with no change to rendered output:
  SVG serialisation, data URI generation, grid iteration order, the
  horizontal/vertical strip helpers, path insertion, and the `cutPath`/
  `creasePath` presets are each now defined once. The shared iteration callback
  signature is exported as `RegionCallback`.
- `Path` no longer casts segments to an unchecked helper type to read their end
  point, and its shape helpers (`rect`, `regularPolygon`, `ellipse`, `spiral`)
  build on its own fluent methods rather than pushing raw segments.
- `fillOklch` and `strokeOklch` now declare `alpha` as optional, matching the
  behaviour they already had.

### Added

- Text. `s.text(content, at, attributes)` draws an SVG `<text>` element, escaping
  its content so any string is safe to draw. Typography is set through the usual
  `Attributes` builder, which gains `fontSize`, `fontFamily`, `fontWeight`,
  `fontStyle`, `textAnchor`, `dominantBaseline` and `letterSpacing`. Text nests
  in groups, is transformed, cloned and styled like any other element.
- Gradients. `s.linearGradient(id, config)` and `s.radialGradient(id, config)`
  define a gradient in the drawing's `<defs>` (only emitted when a drawing has
  one); `.stop(offset, h, s, l, opacity?)` adds colours using the same HSL
  arguments as `fill`. Paint with them via the new `Attributes.fillGradient` and
  `Attributes.strokeGradient`. Coordinates default to fractions of the shape
  being painted, so one gradient fits everything it paints; pass
  `units: "userSpaceOnUse"` for drawing coordinates instead.
- Smooth lines and explicit bezier curves. `Path.smoothLine(points, config)`
  fits a Catmull-Rom spline through the given points and emits it as cubic
  beziers, so — unlike `chaikin`, which cuts corners off a polyline — the curve
  passes exactly through every point. `closed` wraps it round into a loop and
  `tension` controls how far it bulges (`0` gives straight lines). The
  underlying `Path.cubicTo(control1, control2, to)` and
  `Path.quadraticTo(control, to)` expose the raw SVG `C` and `Q` commands for
  when you want to place control points yourself.
- A `Package` CI workflow and `pnpm verify:package` script that build the
  publishable package and smoke-test both the ESM and CJS artifacts (public
  exports resolve, an SVG renders, and the two builds have matching surfaces),
  guarding against broken publishes.
- Tests for `aroundCircle`, `gaussian`, `poisson`, `proportionately`, and
  `uniformRandomInt`, which were previously untested.
- Test coverage for the layout iteration utilities (`forTiling`, `forMargin`,
  `forHorizontal`, `forVertical`, `forGrid`, `build`, `withRandomOrder`, `range`,
  `times`, `downFrom`, `doProportion`, `inDrawing`), the remaining randomness
  helpers (`sample`, `samples`, `shuffle`, `perturb`, `randomPoint`,
  `randomPolarity`, `randomAngle`, `uniformGridPoint`), the SVG output variants
  (`imageSrc`, the Inkscape-ready renderings, `groupWithId`, `clonePath`, and the
  path presets), and `perlin2`, which had no tests at all.
- Coverage reporting via `@vitest/coverage-v8`, a `pnpm test:coverage` script and
  a dedicated `vitest.config.ts`. The library is at 100% statement, branch, line
  and function coverage, enforced as a threshold in CI; the two genuinely
  unreachable defensive branches carry `v8 ignore` comments explaining why.
- Output-validity tests that parse every rendered drawing as XML and every `d`
  attribute as SVG path data, over a range of seeds, so malformed markup,
  invalid path commands and `NaN` coordinates fail the suite. The strict XML and
  path-data parsers used for this live in `src/lib/__tests__/helpers` and have
  tests of their own.
- Property-based tests (`forAll`, seeded from the library's own RNG so runs are
  reproducible) covering the laws the vector, scale, centroid, grid-transform,
  collection and noise helpers have to obey.
- Distribution tests for the randomness helpers: chi-squared uniformity for
  `random`, `uniformRandomInt`, `randomAngle`, `sample` and `shuffle`; the
  normal three-sigma shares for `gaussian`; mean, variance and per-count
  probabilities for `poisson`; and rate checks for `doProportion` and
  `proportionately`.
- A public API test that pins the exact export surface of the package, so an
  accidental rename or removal fails in the diff that causes it.
- Golden-file regression tests: six representative sketches render to checked-in
  `.svg` files under `src/lib/__tests__/__snapshots__`, which can be opened in a
  browser, so a change to what the library draws shows up as a reviewable diff.

## [0.6.2]

- Independent `sweep` flag for arcs (previously tied to `largeArc`), so all four
  arc variants between two points can be drawn.
- `ellipse` now draws four clean quarter arcs instead of overlapping
  half-ellipses (better for pen plotting; visually identical).
- Fixed the published package for Node ESM consumers: proper `exports` map,
  module-type markers, and file extensions in relative imports.
- Added LICENSE (MIT) and README to the published package.
- Documentation improvements (arcs/ellipse API reference and JSDoc).

## [0.6.1]

- Type safety improvements in `Path` and generics, improved path cloning.
- Replaced ESLint with oxlint (type-aware) and added CI workflows for tests and
  linting.

## [0.6.0]

- API reference page and more APIs.

## [0.5.1]

- Minor typo fixes and updated documentation on using with AIs.

## [0.5.0]

- OkLCH.
- Regular Polygon helper.
- More convenient APIs: `A` and `T` for concise Attributes and Transforms.
- Tweaks.

## [0.4.0]

- `groupWithId` to easily build out groups in SVGs (where you only care about
  logically separating).
- `cutPath` and `creasePath` for convenient paths for cut and fold patterns.
- `randomAngle`.
- `transformOrigin` attribute (so you can easily rotate things).
