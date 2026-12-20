import { SolandraSvg, type Point2D } from "@/lib"

export const defaults = { lines: 64, hue: 178, seed: 42 }
export type Settings = typeof defaults

export function ribbon({ lines, hue, seed }: Settings) {
  const s = new SolandraSvg(800, 500, seed)
  s.path(s.A.fill(231, 51, 6)).rect(s.meta.center, 1, 0.625)
  const sway = 0.1 * s.random()
  s.times(lines, (i) => {
    const t = i / lines
    const y = 0.23 + 0.18 * t
    s.strokedPath((a) => a.stroke(hue + 202 * t, 100, 68).strokeWidth(0.002))
      .moveTo([-0.03, y])
      .cubicTo(
        [0.24, -0.48 + 1.25 * t],
        [0.31, 0.96 - t],
        [0.5, 0.28 + sway - 0.09 * t],
      )
      .cubicTo([0.74, -0.48 + t], [0.74, 1.04 - 1.28 * t], [1.03, y])
  })
  return s
}

// One continuous pen stroke. Sample it once and keep the exact points used
// to build the downloadable SVG, including the final return to the start.
export function makePlot() {
  const s = new SolandraSvg(1400, 1000, 1)
  const points: Point2D[] = []
  const distance = [0]
  const path = s.strokedPath((a) => a.stroke(234, 80, 37).strokeWidth(0.0017))
  const [cx, cy] = s.meta.center
  s.range({ from: 0, to: 2 * Math.PI, n: 5400 }, (a) => {
    const angle = 41 * a
    const radius = 0.208 + 0.09 * Math.cos(83 * a)
    const x = 1.26 * radius * Math.cos(angle)
    const y = radius * Math.sin(angle)
    const point: Point2D = [cx + x, cy + y + 0.052 * Math.sin(10 * x)]
    const previous = points[points.length - 1]
    if (previous) {
      path.lineTo(point)
      distance.push(
        distance[distance.length - 1] +
          Math.hypot(point[0] - previous[0], point[1] - previous[1]),
      )
    } else path.moveTo(point)
    points.push(point)
  })
  return { points, distance, length: distance[distance.length - 1], drawing: s }
}

export type Plot = ReturnType<typeof makePlot>
