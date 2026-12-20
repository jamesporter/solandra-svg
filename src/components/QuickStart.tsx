import { useState } from "react"
import { Download, RotateCcw } from "lucide-react"
import { SolandraSvg } from "@/lib"
import coordinates from "../../examples/coordinates.svg"
import plot from "../../examples/plot.svg"
import rosette from "../../examples/rosette.svg"
import tiles from "../../examples/tiles.svg"
import { Slider } from "./ui/slider"
import Source from "./Source"
import { SmallCopyText } from "./SmallCopyText"

const sources = import.meta.glob<string>("../../examples/*.mjs", {
  eager: true,
  query: "?raw",
  import: "default",
})

const sketches = [
  {
    name: "Rosette",
    file: "rosette",
    image: rosette,
    code: sources["../../examples/rosette.mjs"],
    alt: "Gold ellipses rotated around a common centre",
  },
  {
    name: "Tiles",
    file: "tiles",
    image: tiles,
    code: sources["../../examples/tiles.mjs"],
    alt: "A grid of colourful quarter circles",
  },
  {
    name: "Pen plot",
    file: "plot",
    image: plot,
    code: sources["../../examples/plot.mjs"],
    alt: "Nested squares twisting inward in black ink",
  },
]

function Gallery() {
  const [current, select] = useState(sketches[0])
  return (
    <section aria-labelledby="gallery">
      <h2 id="gallery">Three sketches to try</h2>
      <p>
        Pick a drawing. Save its code as <code>{current.file}.mjs</code> and run{" "}
        <code>node {current.file}.mjs</code> in your project.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {sketches.map((sketch) => (
          <button
            type="button"
            key={sketch.file}
            aria-pressed={sketch === current}
            onClick={() => select(sketch)}
            className="cursor-pointer overflow-hidden rounded-lg border bg-background text-sm font-medium hover:border-sky-500 aria-pressed:ring-2 aria-pressed:ring-sky-500"
          >
            <img
              src={sketch.image}
              alt={sketch.alt}
              className="aspect-square w-full bg-white"
              loading="lazy"
            />
            <span className="block py-2">{sketch.name}</span>
          </button>
        ))}
      </div>
      <Source code={current.code} filename={current.file + ".mjs"} />
      <a href={current.image} download={current.file + ".svg"}>
        Download {current.file}.svg
      </a>
      <p className="mt-3">
        For a pen plot, choose <strong>Pen plot</strong>. It uses outlines
        without fills. In your plotter software, set the width to 150 mm, lock
        the aspect ratio and preview the pen travel. The sketch leaves a 15 mm
        border.
      </p>
    </section>
  )
}

const targets = {
  Browser: {
    file: "main.js",
    hint: "Paste into the entry file of a browser project using Vite or another bundler.",
  },
  React: {
    file: "Ribbon.jsx",
    hint: "Render <Ribbon /> anywhere in your React app.",
  },
  Node: {
    file: "ribbon.mjs",
    hint: "Save as ribbon.mjs and run node ribbon.mjs to write ribbon.svg in your current directory.",
  },
}

type Target = keyof typeof targets

function sourceFor(target: Target, lines: number, hue: number, seed: number) {
  const sketch = `import { SolandraSvg } from "solandra-svg"

const s = new SolandraSvg(800, 500, ${seed})
s.times(${lines}, (i) => {
  const t = i / ${lines}
  const y = 0.1 + 0.425 * t
  const bend = 0.85 - t + s.random() * 0.08
  s.strokedPath(a => a.stroke(${hue} + 150 * t, 80, 48))
    .moveTo([0.06, y])
    .cubicTo([0.38, bend], [0.62, 0.625 - bend], [0.94, y])
})`

  switch (target) {
    case "Node":
      return `import { writeFileSync } from "node:fs"
${sketch}

writeFileSync("ribbon.svg", s.image)`
    case "React":
      return `${sketch}

export default function Ribbon() {
  return <img src={s.imageSrc()} alt="A ribbon of coloured curves" />
}`
    case "Browser":
      return `${sketch}

const image = new Image()
image.alt = "A ribbon of coloured curves"
image.src = s.imageSrc()
document.body.append(image)`
  }
}

export function QuickStart() {
  const [lines, setLines] = useState(40)
  const [hue, setHue] = useState(195)
  const [seed, setSeed] = useState(42)
  const [target, setTarget] = useState<Target>("Browser")

  const s = new SolandraSvg(800, 500, seed)
  s.times(lines, (i) => {
    const t = i / lines
    const y = 0.1 + 0.425 * t
    const bend = 0.85 - t + s.random() * 0.08
    s.strokedPath((a) => a.stroke(hue + 150 * t, 80, 48))
      .moveTo([0.06, y])
      .cubicTo([0.38, bend], [0.62, 0.625 - bend], [0.94, y])
  })
  const src = s.imageSrc()
  const controls = [
    { name: "Lines", value: lines, set: setLines, min: 1, max: 80 },
    { name: "Hue", value: hue, set: setHue, min: 0, max: 359 },
    { name: "Seed", value: seed, set: setSeed, min: 1, max: 100 },
  ]

  return (
    <>
      <h1>Solandra SVG</h1>
      <p className="text-lg">
        Draw generative art in JavaScript or TypeScript. Solandra turns paths,
        colours and a random seed into an SVG with no runtime dependencies.
      </p>
      <div className="my-6 grid items-center gap-6 sm:grid-cols-[1.65fr_1fr]">
        <img
          src={src}
          alt="A ribbon of coloured curves"
          width="800"
          height="500"
          className="w-full rounded-xl border bg-white"
        />
        <div className="grid gap-5">
          {controls.map(({ name, value, set, min, max }) => (
            <div key={name}>
              <div className="mb-2 flex justify-between text-sm font-medium">
                <span>{name}</span>
                <span className="font-mono">{value}</span>
              </div>
              <Slider
                aria-label={name}
                value={[value]}
                min={min}
                max={max}
                onValueChange={([next]) => set(next)}
              />
            </div>
          ))}
          <div className="flex items-center justify-between gap-2 text-sm">
            <a
              href={src}
              download="ribbon.svg"
              className="inline-flex items-center gap-1.5"
            >
              <Download className="size-4" /> Save SVG
            </a>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1.5"
              onClick={() => {
                setLines(40)
                setHue(195)
                setSeed(42)
              }}
            >
              <RotateCcw className="size-4" /> Reset
            </button>
          </div>
        </div>
      </div>
      <h2>Run this sketch</h2>
      <SmallCopyText text="npm install solandra-svg" />
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-sky-700 dark:text-sky-300">
          Using pnpm or Yarn?
        </summary>
        <div className="mt-2 grid gap-2">
          <SmallCopyText text="pnpm add solandra-svg" />
          <SmallCopyText text="yarn add solandra-svg" />
        </div>
      </details>
      <div
        role="group"
        aria-label="Choose an environment"
        className="my-4 flex gap-2"
      >
        {(Object.keys(targets) as Target[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={target === name}
            onClick={() => setTarget(name)}
            className="cursor-pointer rounded-md border px-4 py-2 text-sm font-medium hover:border-sky-500 aria-pressed:bg-sky-700 aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
      </div>
      <p>{targets[target].hint}</p>
      <Source
        code={sourceFor(target, lines, hue, seed)}
        filename={targets[target].file}
      />
      <p>
        The third argument, <code>{seed}</code>, seeds the random number
        generator. Move the seed slider and watch the curves shift. Restore the
        same seed, settings and library version to recreate the drawing.
      </p>
      <h2>Find your way around the canvas</h2>
      <p>
        The width is always 1 drawing unit. On this 800 × 500 canvas,
        <code> s.meta.bottom</code> is 500 / 800 = 0.625. Coordinates increase
        right and down. Use <code>s.meta.center</code> to centre a shape at any
        aspect ratio.
      </p>
      <img
        src={coordinates}
        alt="Top left [0, 0], centre [0.5, 0.3125], bottom right [1, 0.625]"
        className="my-4 w-full"
      />
      <Gallery />
    </>
  )
}
