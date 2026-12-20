import { expect, it } from "vitest"
import { scrollPose } from "./scrollPose"

const rest = { turn: 0, scale: 1 }
const peak = { turn: Math.PI / 12, scale: 1.1 }

it("turns and zooms halfway through the visible travel, then eases back", () => {
  const poseAt = (scroll: number) => scrollPose(600 - scroll, scroll, 900)
  expect(poseAt(0)).toEqual(rest)
  expect(poseAt(150).turn).toBeCloseTo(peak.turn / 2)
  expect(poseAt(300)).toEqual(peak)
  expect(poseAt(450).scale).toBeCloseTo(1.05)
  expect(poseAt(600)).toEqual(rest)
  expect(poseAt(750)).toEqual(rest)
})

it("waits for a device below the fold to enter the viewport", () => {
  const poseAt = (scroll: number) => scrollPose(900 - scroll, scroll, 600)
  expect(poseAt(150)).toEqual(rest)
  expect(poseAt(300)).toEqual(rest)
  expect(poseAt(600)).toEqual(peak)
  expect(poseAt(900)).toEqual(rest)
})
