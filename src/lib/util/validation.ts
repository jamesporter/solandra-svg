import type { Point2D } from "./types.js"

/** Validate before looping, consuming randomness or emitting invalid SVG. */
export function finite(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new RangeError(`${name} must be finite`)
  return value
}

export function nonNegative(value: number, name: string): number {
  if (finite(value, name) < 0) throw new RangeError(`${name} must be non-negative`)
  return value
}

export function positive(value: number, name: string): number {
  if (finite(value, name) <= 0) throw new RangeError(`${name} must be positive`)
  return value
}

export function integer(value: number, name: string): number {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${name} must be a safe integer`)
  }
  return value
}

export function count(n: number): void {
  integer(n, "n")
  nonNegative(n, "n")
}

export function unitInterval(value: number, name: string): number {
  if (nonNegative(value, name) > 1) {
    throw new RangeError(`${name} must be at most 1`)
  }
  return value
}

export function checkPoint([x, y]: Point2D): void {
  finite(x, "x")
  finite(y, "y")
}

/** SVG transform and arc syntax require degrees. */
export function svgDegrees(radians: number): number {
  return finite((180 * radians) / Math.PI, "angle")
}
