import { PageLayout } from "@/components/PageLayout"
import Source from "@/components/Source"
import { SVGSketch } from "@/components/SVGSketch"
import { Point2D, v } from "@/lib"

export default function APIReference() {
  return (
    <PageLayout>
      <h1>API Reference</h1>
      <h2>SolandraSvg</h2>
      <p>
        Create a drawing with a width and height in pixels. The optional third
        argument seeds the random number generator. Reuse a seed to reproduce a
        sketch, or omit it for a different result each time.
      </p>
      <Source
        code={`import { SolandraSvg, v, type Point2D } from "solandra-svg"

const s = new SolandraSvg(480, 480, 1)`}
      />
      <p>
        The origin is the top left. Coordinates increase to the right and down.
        One unit equals the width of the drawing on both axes. On a 480 × 240
        canvas, <code>s.meta.bottom</code> is 0.5 and <code>s.meta.center</code>{" "}
        is [0.5, 0.25].
      </p>
      <ul className="list-disc list-inside">
        <li>
          Read <code>s.image</code> to save SVG markup to a file.
        </li>
        <li>
          Set <code>img.src = s.imageSrc()</code> to display the drawing as an
          encoded data URL.
        </li>
      </ul>
      <h2>Path</h2>
      <h3>Rectangles</h3>
      <Source
        code={`s.filledPath((a) => a.fill(210, 80, 50)).rect(s.meta.center, 0.5, 0.2)`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.filledPath((a) => a.fill(210, 80, 50)).rect(s.meta.center, 0.5, 0.2)
        }}
        className="bg-zinc-100"
      />
      <h3>Regular Polygon</h3>
      <Source code={`s.strokedPath().regularPolygon(s.meta.center, 8, 0.2)`} />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.strokedPath().regularPolygon(s.meta.center, 8, 0.2)
        }}
        className="bg-zinc-100"
      />
      <h3>Ellipse</h3>
      <Source code={`s.strokedPath().ellipse(s.meta.center, 0.5, 0.3)`} />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.strokedPath().ellipse(s.meta.center, 0.5, 0.3)
        }}
        className="bg-zinc-100"
      />
      <h3>Arcs</h3>
      <p>
        Draw elliptical arcs between points. By default the radii are taken from
        the distance between the points; use{" "}
        <span className="font-mono">largeArc</span> to take the longer way
        around the same ellipse and <span className="font-mono">sweep</span> to
        draw in the opposite (mirrored) direction.
      </p>
      <Source
        code={`const a: Point2D = [0.35, 0.6]
const b: Point2D = [0.65, 0.4]
s.strokedPath((at) => at.stroke(0, 90, 50)).moveTo(a).arcTo(b)
s.strokedPath((at) => at.stroke(120, 90, 40)).moveTo(a).arcTo(b, { sweep: true })
s.strokedPath((at) => at.stroke(210, 90, 50)).moveTo(a).arcTo(b, { largeArc: true })
s.strokedPath((at) => at.stroke(280, 90, 50))
  .moveTo(a)
  .arcTo(b, { largeArc: true, sweep: false })`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          const a: Point2D = [0.35, 0.6]
          const b: Point2D = [0.65, 0.4]
          s.strokedPath((at) => at.stroke(0, 90, 50))
            .moveTo(a)
            .arcTo(b)
          s.strokedPath((at) => at.stroke(120, 90, 40))
            .moveTo(a)
            .arcTo(b, { sweep: true })
          s.strokedPath((at) => at.stroke(210, 90, 50))
            .moveTo(a)
            .arcTo(b, { largeArc: true })
          s.strokedPath((at) => at.stroke(280, 90, 50))
            .moveTo(a)
            .arcTo(b, { largeArc: true, sweep: false })
        }}
        className="bg-zinc-100"
      />
      <h3>Spiral</h3>
      <Source code={`s.strokedPath().spiral(s.meta.center, 0.1, 50)`} />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.strokedPath().spiral(s.meta.center, 0.1, 50)
        }}
        className="bg-zinc-100"
      />
      <h3>Chaikin</h3>
      <p>Cuts corners to smooth out (note does not apply to start point).</p>
      <Source
        code={`s.filledPath((a) => a.fill(210, 80, 50))
    .rect(s.meta.center, 0.5, 0.2)
    .chaikin(2)`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.filledPath((a) => a.fill(210, 80, 50))
            .rect(s.meta.center, 0.5, 0.2)
            .chaikin(2)
        }}
        className="bg-zinc-100"
      />
      <h3>Smooth Line</h3>
      <p>
        Fits a smooth (Catmull-Rom) curve through every point you give it.
        Unlike <span className="font-mono">chaikin</span>, which cuts corners
        off and so pulls away from your points, this passes exactly through
        them. Pass <span className="font-mono">closed</span> to join the last
        point back to the first, and <span className="font-mono">tension</span>{" "}
        to control how much the curve bulges (
        <span className="font-mono">0</span> gives straight lines).
      </p>
      <Source
        code={`const points = s.build(s.aroundCircle, { n: 7, r: 0.3 }, (at) => at)

s.strokedPath().smoothLine(points, { closed: true })`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          const points = s.build(
            s.aroundCircle,
            { n: 7, r: 0.3 },
            (at: Point2D) => at,
          )
          s.strokedPath().smoothLine(points, { closed: true })
          s.strokedPath((a) =>
            a.stroke(210, 80, 50).strokeWidth(0.002),
          ).smoothLine(points, { closed: true, tension: 0 })
        }}
        className="bg-zinc-100"
      />
      <h3>Bezier Curves</h3>
      <p>
        Where <span className="font-mono">curveTo</span> describes a curve by
        how far it bulges, <span className="font-mono">cubicTo</span> and{" "}
        <span className="font-mono">quadraticTo</span> are the raw SVG{" "}
        <span className="font-mono">C</span> and{" "}
        <span className="font-mono">Q</span> commands: you place the control
        points yourself.
      </p>
      <Source
        code={`s.strokedPath()
    .moveTo([0.1, 0.6])
    .cubicTo([0.3, 0.2], [0.5, 0.9], [0.7, 0.5])
    .quadraticTo([0.85, 0.2], [0.9, 0.6])`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.strokedPath()
            .moveTo([0.1, 0.6])
            .cubicTo([0.3, 0.2], [0.5, 0.9], [0.7, 0.5])
            .quadraticTo([0.85, 0.2], [0.9, 0.6])
        }}
        className="bg-zinc-100"
      />
      <h2>Text</h2>
      <p>
        Draw text with <span className="font-mono">s.text</span>. Positions and
        font sizes are in the same coordinate system as everything else, so{" "}
        <span className="font-mono">0.1</span> is a tenth of the width of the
        drawing. Typography is set through the usual{" "}
        <span className="font-mono">Attributes</span> builder.
      </p>
      <Source
        code={`s.text(
    "solandra",
    s.meta.center,
    s.A.fontSize(0.15)
      .textAnchor("middle")
      .dominantBaseline("middle")
      .fill(210, 80, 50)
  )`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.text(
            "solandra",
            s.meta.center,
            s.A.fontSize(0.15)
              .textAnchor("middle")
              .dominantBaseline("middle")
              .fill(210, 80, 50),
          )
        }}
        className="bg-zinc-100"
      />
      <h2>Gradients</h2>
      <p>
        Define a gradient on the drawing, then paint any path or text with it by{" "}
        <span className="font-mono">id</span>. Stops take the same HSL arguments
        as <span className="font-mono">fill</span>. Coordinates default to
        fractions of the shape being painted, so one gradient fits every shape
        that uses it.
      </p>
      <Source
        code={`s.linearGradient("sky", { to: [0, 1] })
    .stop(0, 210, 80, 60)
    .stop(1, 340, 80, 65)

s.path(s.A.fillGradient("sky")).rect(s.meta.center, 0.7, 0.5)`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.linearGradient("sky", { to: [0, 1] })
            .stop(0, 210, 80, 60)
            .stop(1, 340, 80, 65)
          s.radialGradient("glow", { focus: [0.35, 0.35] })
            .stop(0, 50, 90, 70)
            .stop(1, 20, 90, 45, 0)

          s.path(s.A.fillGradient("sky")).rect(s.meta.center, 0.7, 0.5)
          s.path(s.A.fillGradient("glow")).ellipse(s.meta.center, 0.4, 0.4)
        }}
        className="bg-zinc-100"
      />
      <h2>Attributes</h2>
      <p>
        Use the fluent <span className="font-mono">Attributes</span> builder to
        configure reusable fill and stroke styles, opacity, dash patterns,{" "}
        <span className="font-mono">class</span>/
        <span className="font-mono">id</span> hooks, and even transforms. Start
        from helpers like <span className="font-mono">Attributes.stroked</span>{" "}
        or <span className="font-mono">Attributes.filled</span>, then chain
        calls to tailor the output for each path.
      </p>
      <h2>Transforms</h2>
      <p>
        Each access to <code>s.T</code> starts a fresh transform. All geometric
        angles, including skew and arc rotation, use radians. Here the
        rectangle rotates about its own centre at [0, 0] before the group
        moves it to the drawing centre.
        Use <code>transformOrigin</code> to rotate and scale around another point.
      </p>
      <Source
        code={`const transform = s.T.translate(s.meta.center).rotate(Math.PI / 4)
s.group(s.A.transform(transform), () => {
  s.strokedPath().rect([0, 0], 0.5, 0.25)
})`}
      />
      <h2>Layout and iteration</h2>
      <p>
        The region helpers call <code>callback(topLeft, size, center, index)</code>{" "}
        for each region. Size is a [width, height] pair. Indices start at zero.
        A margin insets the whole layout.
      </p>
      <h3>forMargin</h3>
      <Source
        code={`s.forMargin(0.1, (_, d, c) => {
  s.strokedPath().rect(c, ...d)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.forMargin(0.1, (_, d, c) => {
            s.strokedPath().rect(c, ...d)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>forTiling</h3>
      <p>
        The default grid has <code>n</code> columns and <code>n</code> rows.
        With <code>type: "square"</code>, the number of rows is{" "}
        <code>Math.floor(n * s.meta.bottom)</code>. Cells are visited down
        each column unless you set <code>order: "rowFirst"</code>.
      </p>
      <Source
        code={`s.forTiling({ n: 5, type: "square" }, (_, d, c, i) => {
  s.filledPath((a) => a.fill(210 - i * 6, 80, 50)).rect(c, ...d)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.forTiling({ n: 5, type: "square" }, (_, d, c, i) => {
            s.filledPath((a) => a.fill(210 - i * 6, 80, 50)).rect(c, ...d)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>forHorizontal</h3>
      <p>Visit columns from left to right.</p>
      <Source
        code={`s.forHorizontal({ n: 40, margin: 0.1 }, (_, d, c, i) => {
  s.filledPath((a) => a.fill(210, 80 - i, 50)).rect(s.perturb({ at: c }), ...d)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.forHorizontal({ n: 40, margin: 0.1 }, (_, d, c, i) => {
            s.filledPath((a) => a.fill(210, 80 - i, 50)).rect(
              s.perturb({ at: c }),
              ...d,
            )
          })
        }}
        className="bg-zinc-100"
      />

      <h3>forVertical</h3>
      <p>Visit rows from top to bottom.</p>
      <h3>forGrid</h3>
      <p>
        Visit integer points within inclusive bounds. The callback receives
        [x, y] and an index. Scale the coordinates to fit the drawing.
      </p>
      <h3>build</h3>
      <p>
        Collect callback results into an array. For example, gather a grid of
        points to use in a later drawing step.
      </p>
      <Source
        code={`const points = s.build(
  s.forGrid,
  { minX: 1, maxX: 4, minY: 1, maxY: 4 },
  ([x, y]) => [x / 5, y * s.meta.bottom / 5] as Point2D
)
points.forEach((at) => s.filledPath().ellipse(at, 0.04, 0.04))`}
      />
      <h3>aroundCircle</h3>
      <Source
        code={`s.aroundCircle({ n: 40 }, (p, i) => {
  s.filledPath((a) => a.fill(340 - i, 80, 50, 0.8)).regularPolygon(
    s.perturb({ at: p }),
    6,
    0.05
  )
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.aroundCircle({ n: 40 }, (p, i) => {
            s.filledPath((a) => a.fill(340 - i, 80, 50, 0.8)).regularPolygon(
              s.perturb({ at: p }),
              6,
              0.05,
            )
          })
        }}
        className="bg-zinc-100"
      />
      <h3>range</h3>
      <p>
        Divide the interval from <code>from</code> to <code>to</code> into{" "}
        <code>n</code> steps. Both endpoints are included by default. Pass{" "}
        <code>inclusive: false</code> to omit the final value.
      </p>
      <Source code={`s.range({ n: 4 }, (x) => console.log(x)) // 0, 0.25, 0.5, 0.75, 1`} />

      <h2>(Pseudo)Randomness</h2>
      <p>
        Each drawing has its own random sequence. Each call advances that
        sequence, so changing the order of calls changes the sketch even when
        the seed stays the same.
      </p>
      <h3>withRandomOrder</h3>
      <p>
        Shuffle any iterator so repeated patterns are drawn in a fresh order.
      </p>
      <Source
        code={`s.withRandomOrder(
  (config, cb) => s.forTiling(config, cb),
  { n: 5, type: "square" } as const,
  (_, d: Point2D, c, i) => {
    const hue = 200 + (i % 6) * 15
    s.filledPath((a) => a.fill(hue, 80, 60, 0.9)).rect(
      c,
      ...v.scale(d, 1.8)
    )
  }
)`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.withRandomOrder(
            (config, cb) => s.forTiling(config, cb),
            { n: 5, type: "square" } as const,
            (_, d: Point2D, c, i) => {
              const hue = 200 + (i % 6) * 15
              s.filledPath((a) => a.fill(hue, 80, 60, 0.9)).rect(
                c,
                ...v.scale(d, 1.8),
              )
            },
          )
        }}
        className="bg-zinc-100"
      />
      <h3>doProportion</h3>
      <p>
        Run a callback with probability <span className="font-mono">p</span>.
      </p>
      <Source
        code={`s.forTiling({ n: 6, type: "square" }, (_, d, c) => {
  s.strokedPath().rect(c, ...d)
  s.doProportion(0.3, () => {
    const r = Math.min(d[0], d[1]) * 0.35
    s.filledPath((a) => a.fill(340, 80, 60, 0.8)).regularPolygon(c, 6, r)
  })
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.forTiling({ n: 6, type: "square" }, (_, d, c) => {
            s.strokedPath().rect(c, ...d)
            s.doProportion(0.3, () => {
              const r = Math.min(d[0], d[1]) * 0.35
              s.filledPath((a) => a.fill(340, 80, 60, 0.8)).regularPolygon(
                c,
                6,
                r,
              )
            })
          })
        }}
        className="bg-zinc-100"
      />
      <h3>proportionately</h3>
      <p>Pick outcomes with weighted probabilities.</p>
      <Source
        code={`s.forTiling({ n: 5, type: "square" }, (_, d, c) => {
  const hue = s.proportionately([
    [5, () => 210],
    [2, () => 40],
    [1, () => 330],
  ])
  s.filledPath((a) => a.fill(hue, 80, 60)).rect(c, ...d)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.forTiling({ n: 5, type: "square" }, (_, d, c) => {
            const hue = s.proportionately([
              [5, () => 210],
              [2, () => 40],
              [1, () => 330],
            ])
            s.filledPath((a) => a.fill(hue, 80, 60)).rect(c, ...d)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>randomPoint</h3>
      <p>Grab a uniform point within the drawing bounds.</p>
      <Source
        code={`s.times(120, () => {
  const point = s.randomPoint()
  s.filledPath((a) => a.fill(210, 80, 60, 0.6)).regularPolygon(
    point,
    3,
    0.02
  )
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.times(120, () => {
            const point = s.randomPoint()
            s.filledPath((a) => a.fill(210, 80, 60, 0.6)).regularPolygon(
              point,
              3,
              0.02,
            )
          })
        }}
        className="bg-zinc-100"
      />
      <h3>random</h3>
      <p>
        Get a uniform number in <span className="font-mono">[0, 1)</span>.
      </p>
      <Source
        code={`s.times(45, () => {
  const radius = 0.05 + s.random() * 0.25
  s.strokedPath((a) => a.strokeWidth(0.002 + s.random() * 0.003)).regularPolygon(
    s.meta.center,
    6,
    radius
  )
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.times(45, () => {
            const radius = 0.05 + s.random() * 0.25
            s.strokedPath((a) =>
              a.strokeWidth(0.002 + s.random() * 0.003),
            ).regularPolygon(s.meta.center, 6, radius)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>randomAngle</h3>
      <p>
        Sample a rotation between <span className="font-mono">0</span> and{" "}
        <span className="font-mono">2π</span>.
      </p>
      <Source
        code={`s.forTiling({ n: 5, type: "square" }, (_, d, c) => {
  const angle = s.randomAngle()
  const r = Math.min(d[0], d[1]) * 0.45
  s.strokedPath().regularPolygon(c, 4, r, angle)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.forTiling({ n: 5, type: "square" }, (_, d, c) => {
            const angle = s.randomAngle()
            const r = Math.min(d[0], d[1]) * 0.45
            s.strokedPath().regularPolygon(c, 4, r, angle)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>uniformRandomInt</h3>
      <p>Get inclusive integer ranges with optional bounds.</p>
      <Source
        code={`s.forTiling({ n: 6, type: "square" }, (_, d, c) => {
  const sides = s.uniformRandomInt({ from: 3, to: 8 })
  const r = Math.min(d[0], d[1]) * 0.45
  s.filledPath((a) => a.fill(60 + sides * 30, 80, 60)).regularPolygon(
    c,
    sides,
    r
  )
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.forTiling({ n: 6, type: "square" }, (_, d, c) => {
            const sides = s.uniformRandomInt({ from: 3, to: 8 })
            const r = Math.min(d[0], d[1]) * 0.45
            s.filledPath((a) => a.fill(60 + sides * 30, 80, 60)).regularPolygon(
              c,
              sides,
              r,
            )
          })
        }}
        className="bg-zinc-100"
      />
      <h3>uniformGridPoint</h3>
      <p>Choose integer points from a discrete grid.</p>
      <Source
        code={`const stepX = 1 / 6
const stepY = (1 / s.meta.aspectRatio) / 6

s.times(200, () => {
  const [gx, gy] = s.uniformGridPoint({ minX: 0, maxX: 5, minY: 0, maxY: 5 })
  const point: [number, number] = [
    stepX / 2 + gx * stepX,
    stepY / 2 + gy * stepY,
  ]
  s.filledPath((a) => a.fill(210, 80, 60, 0.3)).ellipse(point, stepX, stepY)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          const stepX = 1 / 6
          const stepY = 1 / s.meta.aspectRatio / 6

          s.times(200, () => {
            const [gx, gy] = s.uniformGridPoint({
              minX: 0,
              maxX: 5,
              minY: 0,
              maxY: 5,
            })
            const point: [number, number] = [
              stepX / 2 + gx * stepX,
              stepY / 2 + gy * stepY,
            ]
            s.filledPath((a) => a.fill(210, 80, 60, 0.3)).ellipse(
              s.perturb({ at: point, magnitude: 0.025 }),
              stepX,
              stepY,
            )
          })
        }}
        className="bg-zinc-100"
      />
      <h3>randomPolarity</h3>
      <p>
        Flip signs randomly between <span className="font-mono">-1</span> and{" "}
        <span className="font-mono">1</span>.
      </p>
      <Source
        code={`s.times(20, (i) => {
  const polarity = s.randomPolarity()
  const y = 0.1 + (i / 20) * (0.8 / s.meta.aspectRatio)
  const x = 0.5 + polarity * 0.25
  s.filledPath((a) =>
    a.fill(polarity === 1 ? 210 : 340, 80, 60, 0.85)
  ).rect([x, y], 0.18, 0.05)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.times(20, (i) => {
            const polarity = s.randomPolarity()
            const y = 0.1 + (i / 20) * (0.8 / s.meta.aspectRatio)
            const x = 0.5 + polarity * 0.25
            s.filledPath((a) =>
              a.fill(polarity === 1 ? 210 : 340, 80, 60, 0.85),
            ).rect([x, y], 0.18, 0.05)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>sample</h3>
      <p>Select one item uniformly from a non-empty array.</p>
      <Source
        code={`const palette: [number, number, number][] = [
  [210, 80, 60],
  [340, 80, 60],
  [40, 80, 60],
]

s.forTiling({ n: 6, type: "square" }, (_, d, c) => {
  const [h, sValue, l] = s.sample(palette)
  s.filledPath((a) => a.fill(h, sValue, l)).rect(c, ...d)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          const palette: [number, number, number][] = [
            [210, 80, 60],
            [340, 80, 60],
            [40, 80, 60],
          ]

          s.forTiling({ n: 6, type: "square" }, (_, d, c) => {
            const [h, sValue, l] = s.sample(palette)
            s.filledPath((a) => a.fill(h, sValue, l)).rect(c, ...d)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>samples</h3>
      <p>Draw multiple samples (with replacement) from an array.</p>
      <Source
        code={`const palette: [number, number, number][] = [
  [210, 80, 60],
  [280, 70, 60],
  [40, 80, 60],
  [340, 80, 60],
]
const picks = s.samples(8, palette)

picks.forEach(([h, sValue, l], i) => {
  const w = 1 / picks.length
  const x = w * i + w / 2
  s.filledPath((a) => a.fill(h, sValue, l, 0.9)).rect(
    [x, s.meta.center[1]],
    w,
    0.9 / s.meta.aspectRatio
  )
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          const palette: [number, number, number][] = [
            [210, 80, 60],
            [280, 70, 60],
            [40, 80, 60],
            [340, 80, 60],
          ]
          const picks = s.samples(8, palette)

          picks.forEach(([h, sValue, l], i) => {
            const w = 1 / picks.length
            const x = w * i + w / 2
            s.filledPath((a) => a.fill(h, sValue, l, 0.9)).rect(
              [x, s.meta.center[1]],
              w,
              0.9 / s.meta.aspectRatio,
            )
          })
        }}
        className="bg-zinc-100"
      />
      <h3>shuffle</h3>
      <p>Randomise an array in place.</p>
      <Source
        code={`const hues = s.shuffle([210, 260, 40, 10, 320, 180])

s.forHorizontal({ n: hues.length, margin: 0.05 }, (_, d, c, i) => {
  const hue = hues[i % hues.length]
  s.filledPath((a) => a.fill(hue, 80, 60, 0.85)).rect(c, ...d)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          const hues = s.shuffle([210, 260, 40, 10, 320, 180])

          s.forHorizontal({ n: hues.length, margin: 0.05 }, (_, d, c, i) => {
            const hue = hues[i % hues.length]
            s.filledPath((a) => a.fill(hue, 80, 60, 0.85)).rect(c, ...d)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>perturb</h3>
      <p>Jitter a point by a small random offset.</p>
      <Source
        code={`s.forTiling({ n: 6, type: "square" }, (_, d, c) => {
  const center = s.perturb({ at: c, magnitude: 0.08 })
  const r = Math.min(d[0], d[1]) * 0.4
  s.strokedPath().regularPolygon(center, 6, r)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.forTiling({ n: 6, type: "square" }, (_, d, c) => {
            const center = s.perturb({ at: c, magnitude: 0.08 })
            const r = Math.min(d[0], d[1]) * 0.4
            s.strokedPath().regularPolygon(center, 6, r)
          })
        }}
        className="bg-zinc-100"
      />
      <h3>gaussian</h3>
      <p>Generate bell-curve distributed numbers.</p>
      <Source
        code={`s.times(200, () => {
  const x = 0.5 + Math.max(-0.4, Math.min(0.4, s.gaussian({ sd: 0.12 })))
  const y =
    s.meta.center[1] +
    Math.max(
      -0.25 / s.meta.aspectRatio,
      Math.min(0.25 / s.meta.aspectRatio, s.gaussian({ sd: 0.08 }) / s.meta.aspectRatio)
    )
  s.filledPath((a) => a.fill(210, 80, 60, 0.5)).ellipse([x, y], 0.04, 0.04)
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.times(200, () => {
            const x =
              0.5 + Math.max(-0.4, Math.min(0.4, s.gaussian({ sd: 0.12 })))
            const y =
              s.meta.center[1] +
              Math.max(
                -0.25 / s.meta.aspectRatio,
                Math.min(
                  0.25 / s.meta.aspectRatio,
                  s.gaussian({ sd: 0.08 }) / s.meta.aspectRatio,
                ),
              )
            s.filledPath((a) => a.fill(210, 80, 60, 0.5)).ellipse(
              [x, y],
              0.04,
              0.04,
            )
          })
        }}
        className="bg-zinc-100"
      />
      <h3>poisson</h3>
      <p>Sample counts from a Poisson distribution with a rate from 0 to 1,000,000.</p>
      <Source
        code={`s.times(10, () => {
  const petals = Math.max(3, s.poisson(6))
  s.aroundCircle({ n: petals, r: 0.28 }, (p, i) => {
    const hue = 200 + i * (120 / petals)
    s.filledPath((a) => a.fill(hue, 80, 60, 0.85)).regularPolygon(
      p,
      3,
      0.05
    )
  })
})`}
      />
      <SVGSketch
        width={320}
        height={320}
        sketch={(s) => {
          s.times(10, () => {
            const petals = Math.max(3, s.poisson(6))
            s.aroundCircle({ n: petals, r: 0.28 }, (p, i) => {
              const hue = 200 + i * (120 / petals)
              s.filledPath((a) => a.fill(hue, 80, 60, 0.85)).regularPolygon(
                p,
                3,
                0.05,
              )
            })
          })
        }}
        className="bg-zinc-100"
      />
      <h2>Utilities</h2>
      <p>
        Use <code>c</code> for collections and <code>v</code> for points and
        vectors. This sketch connects consecutive points, then marks each
        midpoint with a circle.
      </p>
      <Source
        code={`import { c, v, SolandraSvg } from "solandra-svg"

const s = new SolandraSvg(480, 480, 1)
const points = c.arrayOf(8, () => s.randomPoint())
for (const [a, b] of c.pairWise(points)) {
  s.strokedPath().moveTo(a).lineTo(b)
  const midpoint = v.scale(v.add(a, b), 0.5)
  s.filledPath().ellipse(midpoint, 0.03, 0.03)
}`}
      />
    </PageLayout>
  )
}
