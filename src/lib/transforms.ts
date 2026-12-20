import { checkPoint, svgDegrees } from "./util/validation.js"
import { Point2D } from "./util/types.js"

/**
 * Fluent builder for SVG transform attribute strings.
 *
 * Supports translate, scale, rotate, skewX, and skewY operations.
 * Methods return `this` for chaining, and the result is obtained via the {@link string} getter.
 *
 * Accessible as `s.T` on a {@link SolandraSvg} instance for convenience.
 *
 * @example
 * ```ts
 * new Transform()
 *   .translate([0.5, 0.5])
 *   .rotate(Math.PI / 4)
 *   .scale(2)
 * ```
 */
export class Transform {
  /** The accumulated list of SVG transform function strings. */
  transforms: string[] = []

  /**
   * Applies a translation by the given point.
   *
   * @param by - The translation offset as a {@link Point2D}
   * @returns `this` for chaining
   */
  translate(by: Point2D): Transform
  /**
   * Applies a translation by separate x and y values.
   *
   * @param x - The horizontal offset
   * @param y - The vertical offset
   * @returns `this` for chaining
   */
  translate(x: number, y: number): Transform
  translate(...args: [Point2D] | Point2D): Transform {
    const point = args.length === 1 ? args[0] : args
    checkPoint(point)
    this.transforms.push(`translate(${point[0]}, ${point[1]})`)
    return this
  }

  /**
   * Applies a scale transformation by the given point (independent x/y scaling).
   *
   * @param by - The scale factors as a {@link Point2D}
   * @returns `this` for chaining
   */
  scale(by: Point2D): Transform
  /**
   * Applies a uniform scale transformation.
   *
   * @param a - The uniform scale factor
   * @returns `this` for chaining
   */
  scale(a: number): Transform
  /**
   * Applies a non-uniform scale transformation.
   *
   * @param x - The horizontal scale factor
   * @param y - The vertical scale factor
   * @returns `this` for chaining
   */
  scale(x: number, y: number): Transform
  scale(x: number | Point2D, y?: number): Transform {
    const scale: Point2D = Array.isArray(x) ? x : [x, y ?? x]
    checkPoint(scale)
    this.transforms.push(`scale(${scale[0]}, ${scale[1]})`)
    return this
  }

  /**
   * Applies a rotation around the origin.
   *
   * @param angle - The rotation angle in radians
   * @returns `this` for chaining
   */
  rotate(angle: number): Transform
  /**
   * Applies a rotation around a specified center point.
   *
   * @param angle - The rotation angle in radians
   * @param x - The x coordinate of the rotation center
   * @param y - The y coordinate of the rotation center
   * @returns `this` for chaining
   */
  rotate(angle: number, x: number, y: number): Transform
  rotate(angle: number, ...center: [] | Point2D): Transform {
    let extra = ""
    if (center.length) {
      checkPoint(center)
      extra = `, ${center[0]}, ${center[1]}`
    }
    this.transforms.push(`rotate(${svgDegrees(angle)}${extra})`)
    return this
  }

  /**
   * Applies a skew transformation along the x-axis.
   *
   * @param x - The skew angle in radians
   * @returns `this` for chaining
   */
  skewX(x: number): Transform {
    this.transforms.push(`skewX(${svgDegrees(x)})`)
    return this
  }

  /**
   * Applies a skew transformation along the y-axis.
   *
   * @param y - The skew angle in radians
   * @returns `this` for chaining
   */
  skewY(y: number): Transform {
    this.transforms.push(`skewY(${svgDegrees(y)})`)
    return this
  }

  /**
   * Serialises the accumulated transforms into an SVG `transform` attribute value.
   *
   * @returns A space-separated string of SVG transform functions
   */
  get string(): string {
    return this.transforms.join(" ")
  }
}
