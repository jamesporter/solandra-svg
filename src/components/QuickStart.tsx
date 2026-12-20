import { useState, useMemo, useEffect } from "react"
import { Download, RotateCcw } from "lucide-react"
import { Hero } from "./studio/Hero"
import { defaults, ribbon } from "./studio/art"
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
      <div className="mt-6 grid grid-cols-3 gap-3">
        {sketches.map((sketch) => (
          <button
            type="button"
            key={sketch.file}
            aria-pressed={sketch === current}
            onClick={() => select(sketch)}
            className="cursor-pointer overflow-hidden rounded-lg border bg-background text-sm font-medium hover:border-violet-400 aria-pressed:ring-2 aria-pressed:ring-violet-400"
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
s.path(s.A.fill(231, 51, 6)).rect(s.meta.center, 1, 0.625)
const sway = 0.1 * s.random()
s.times(${lines}, i => {
  const t = i / ${lines}
  const y = 0.23 + 0.18 * t
  s.strokedPath(a => a.stroke(${hue} + 202 * t, 100, 68)
    .strokeWidth(0.002))
    .moveTo([-0.03, y])
    .cubicTo([0.24, -0.48 + 1.25 * t], [0.31, 0.96 - t],
      [0.5, 0.28 + sway - 0.09 * t])
    .cubicTo([0.74, -0.48 + t], [0.74, 1.04 - 1.28 * t],
      [1.03, y])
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
  const [settings, setSettings] = useState(defaults)
  const { lines, hue, seed } = settings
  const [target, setTarget] = useState<Target>("Browser")
  const src = useMemo(() => ribbon(settings).imageSrc(), [settings])
  const controls = [
    { name: "Lines", key: "lines", min: 1, max: 80 },
    { name: "Hue", key: "hue", min: 0, max: 359 },
    { name: "Seed", key: "seed", min: 1, max: 100 },
  ] as const

  useEffect(() => {
    const id = location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  return (
    <>
      <Hero src={src} settings={settings} setSettings={setSettings} />
      <section id="playground" aria-labelledby="sketch-heading">
        <div className="studio-content">
          <h2 id="sketch-heading">Sketch playground</h2>
          <p>
            Adjust the curves from the laptop screen. Copy the code to recreate
            your drawing.
          </p>
          <div className="playground-grid">
            <div>
              <img
                src={src}
                alt="A ribbon of coloured curves"
                width="800"
                height="500"
                className="w-full rounded-xl border"
              />
              <div className="grid gap-5 mt-6">
                {controls.map(({ name, key, min, max }) => (
                  <div key={name}>
                    <div className="mb-3 flex justify-between text-sm font-medium">
                      <span>{name}</span>
                      <span className="font-mono">{settings[key]}</span>
                    </div>
                    <Slider
                      aria-label={name}
                      value={[settings[key]]}
                      min={min}
                      max={max}
                      onValueChange={([next]) =>
                        setSettings({ ...settings, [key]: next })
                      }
                    />
                  </div>
                ))}
                <div className="flex items-center justify-between text-sm">
                  <a
                    href={src}
                    download="ribbon.svg"
                    className="inline-flex items-center gap-1.5"
                  >
                    <Download className="size-4" /> Save SVG
                  </a>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5"
                    onClick={() => setSettings(defaults)}
                  >
                    <RotateCcw className="size-4" /> Reset
                  </button>
                </div>
                <p>
                  The seed controls the bend. Use the same seed, settings and
                  library version to recreate the curves.
                </p>
              </div>
            </div>
            <div>
              <div
                role="group"
                aria-label="Choose an environment"
                className="targets"
              >
                {(Object.keys(targets) as Target[]).map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={target === name}
                    onClick={() => setTarget(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <SmallCopyText text="npm install solandra-svg" />
              <details className="my-2 text-sm">
                <summary className="cursor-pointer">
                  Using pnpm or Yarn?
                </summary>
                <div className="mt-2 grid gap-2">
                  <SmallCopyText text="pnpm add solandra-svg" />
                  <SmallCopyText text="yarn add solandra-svg" />
                </div>
              </details>
              <p>{targets[target].hint}</p>
              <Source
                code={sourceFor(target, lines, hue, seed)}
                filename={targets[target].file}
              />
            </div>
          </div>
        </div>
      </section>
      <div className="guide mx-auto max-w-[800px] px-5">
        <h2>Find your way around the canvas</h2>
        <p>
          The width is always 1 drawing unit. On this 800 × 500 canvas,
          <code> s.meta.bottom</code> is 500 / 800 = 0.625. Coordinates increase
          right and down. Use <code>s.meta.center</code> to centre a shape at
          any aspect ratio.
        </p>
        <img
          src={coordinates}
          alt="Top left [0, 0], centre [0.5, 0.3125], bottom right [1, 0.625]"
          className="my-4 w-full"
        />
        <Gallery />
      </div>
    </>
  )
}
