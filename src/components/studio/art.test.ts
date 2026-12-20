import { expect, it } from "vitest"
import { defaults, makePlot, ribbon } from "./art"

it("recreates a laptop drawing from its controls", () => {
  const initial = ribbon(defaults).image
  for (const key of ["seed", "hue", "lines"] as const) {
    const changed = ribbon({ ...defaults, [key]: defaults[key] + 1 })
    expect(changed.image).not.toBe(initial)
  }
  expect(ribbon({ ...defaults }).image).toBe(initial)
})

it("plots a single continuous stroke within the sheet", () => {
  const { points, distance, length, drawing } = makePlot()
  expect(points.every((point) => drawing.inDrawing(point))).toBe(true)
  expect(points[points.length - 1][0]).toBeCloseTo(points[0][0])
  expect(points[points.length - 1][1]).toBeCloseTo(points[0][1])
  expect(distance).toHaveLength(points.length)
  expect(distance[0]).toBe(0)
  expect(distance.every((d, i) => i === 0 || d > distance[i - 1])).toBe(true)
  expect(distance[points.length - 1]).toBe(length)
  expect(drawing.image.match(/<path /g)).toHaveLength(1)
  expect(drawing.image.match(/L/g)).toHaveLength(points.length - 1)
})
