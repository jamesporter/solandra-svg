import { checkPoint, finite, nonNegative, unitInterval } from "./util/validation.js"
import { Transform } from "./transforms.js"
import { hslToRgb } from "./util/colorCalcs.js"
import { Point2D } from "./util/types.js"
import { escapeAttribute } from "./util/internalUtil.js"

/**
 * Fluent builder for SVG presentation attributes and inline styles.
 *
 * Supports fill, stroke, opacity, dash patterns, transforms, CSS classes, and IDs.
 * Methods return `this` for chaining. Use the {@link string} getter to serialise
 * the attributes for embedding in SVG markup.
 *
 * Also provides static factory methods ({@link stroked}, {@link filled}, {@link empty})
 * for common presets.
 *
 * @example
 * ```ts
 * new Attributes()
 *   .fill(200, 80, 50)
 *   .strokeWidth(0.01)
 *   .stroke(0, 0, 0)
 * ```
 */
export class Attributes {
  private attributes: { [key: string]: string | number } = {}
  private styleAttributes: { [key: string]: string | number } = {}

  /**
   * Sets the overall opacity of the element.
   *
   * @param opacity - Opacity value from `0` (transparent) to `1` (opaque)
   * @returns `this` for chaining
   */
  opacity(opacity: number): Attributes {
    this.styleAttributes["opacity"] = unitInterval(opacity, "opacity")
    return this
  }

  /**
   * Sets the fill colour using HSL values, rendered as a hex RGB string.
   *
   * @param hue - Hue from `0` to `360`
   * @param saturation - Saturation from `0` to `100`
   * @param lightness - Lightness from `0` to `100`
   * @param opacity - Optional fill opacity from `0` to `1`
   * @returns `this` for chaining
   */
  fill(
    hue: number,
    saturation: number,
    lightness: number,
    opacity?: number,
  ): Attributes {
    return this.setHsl("fill", hue, saturation, lightness, opacity)
  }

  /**
   * Sets a paint property to an HSL colour (as hex RGB), with optional opacity.
   *
   * @param property - Either `"fill"` or `"stroke"`
   * @param hue - Hue from `0` to `360`
   * @param saturation - Saturation from `0` to `100`
   * @param lightness - Lightness from `0` to `100`
   * @param opacity - Optional opacity from `0` to `1`
   * @returns `this` for chaining
   */
  private setHsl(
    property: "fill" | "stroke",
    hue: number,
    saturation: number,
    lightness: number,
    opacity?: number,
  ): Attributes {
    if (opacity !== undefined) unitInterval(opacity, "opacity")
    this.styleAttributes[property] = hslToRgb(
      hue / 360,
      saturation / 100,
      lightness / 100,
    )
    if (opacity !== undefined) {
      this.styleAttributes[`${property}-opacity`] = opacity
    }
    return this
  }

  /**
   * Removes the fill (sets it to `"none"`).
   *
   * @returns `this` for chaining
   */
  noFill(): Attributes {
    this.styleAttributes["fill"] = "none"
    return this
  }

  /**
   * Sets the fill opacity independently of the fill colour.
   *
   * @param opacity - Opacity value from `0` to `1`
   * @returns `this` for chaining
   */
  fillOpacity(opacity: number): Attributes {
    this.styleAttributes["fill-opacity"] = unitInterval(opacity, "opacity")
    return this
  }

  /**
   * Sets the fill colour using the OkLCH colour space.
   *
   * OkLCH provides perceptually uniform colour manipulation. Note that this may not
   * be supported in all SVG renderers, but works in modern browsers.
   *
   * @param lightness - Perceptual lightness (typically `0` to `1`)
   * @param chroma - Colour intensity (typically `0` to `0.4`)
   * @param hue - Hue angle in degrees (`0` to `360`)
   * @param alpha - Optional opacity from `0` to `1`, embedded in the `oklch()` value
   * @returns `this` for chaining
   */
  fillOklch(
    lightness: number,
    chroma: number,
    hue: number,
    alpha?: number,
  ): Attributes {
    finite(lightness, "lightness")
    nonNegative(chroma, "chroma")
    finite(hue, "hue")
    if (alpha !== undefined) unitInterval(alpha, "alpha")
    this.styleAttributes["fill"] = `oklch(${lightness} ${chroma} ${hue}${
      alpha !== undefined ? ` / ${alpha * 100}%` : ""
    })`
    return this
  }

  /**
   * Sets the stroke colour using HSL values, rendered as a hex RGB string.
   *
   * @param hue - Hue from `0` to `360`
   * @param saturation - Saturation from `0` to `100`
   * @param lightness - Lightness from `0` to `100`
   * @param alpha - Optional stroke opacity from `0` to `1`
   * @returns `this` for chaining
   */
  stroke(
    hue: number,
    saturation: number,
    lightness: number,
    alpha?: number,
  ): Attributes {
    return this.setHsl("stroke", hue, saturation, lightness, alpha)
  }

  /**
   * Sets the stroke colour using the OkLCH colour space.
   *
   * @param lightness - Perceptual lightness (typically `0` to `1`)
   * @param chroma - Colour intensity (typically `0` to `0.4`)
   * @param hue - Hue angle in degrees (`0` to `360`)
   * @param alpha - Optional stroke opacity from `0` to `1`, set as `stroke-opacity`
   * @returns `this` for chaining
   */
  strokeOklch(
    lightness: number,
    chroma: number,
    hue: number,
    alpha?: number,
  ): Attributes {
    finite(lightness, "lightness")
    nonNegative(chroma, "chroma")
    finite(hue, "hue")
    if (alpha !== undefined) unitInterval(alpha, "alpha")
    this.styleAttributes["stroke"] = `oklch(${lightness} ${chroma} ${hue})`

    if (alpha !== undefined) {
      this.styleAttributes["stroke-opacity"] = alpha
    }

    return this
  }

  /**
   * Sets the stroke opacity independently of the stroke colour.
   *
   * @param opacity - Opacity value from `0` to `1`
   * @returns `this` for chaining
   */
  strokeOpacity(opacity: number): Attributes {
    this.styleAttributes["stroke-opacity"] = unitInterval(opacity, "opacity")
    return this
  }

  /**
   * Sets the stroke width.
   *
   * Note: When using the default `0`-to-`1` viewBox, values like `0.005` are typical.
   *
   * @param width - The stroke width in viewBox units
   * @returns `this` for chaining
   */
  strokeWidth(width: number): Attributes {
    this.styleAttributes["stroke-width"] = nonNegative(width, "stroke width")
    return this
  }

  /**
   * Sets the stroke line cap style.
   *
   * @param cap - The line cap: `"butt"`, `"round"`, or `"square"`
   * @returns `this` for chaining
   */
  lineCap(cap: "butt" | "round" | "square"): Attributes {
    this.styleAttributes["stroke-linecap"] = cap
    return this
  }

  /**
   * Sets the stroke line join style.
   *
   * @param join - The line join: `"arcs"`, `"bevel"`, `"miter"`, `"miter-clip"`, or `"round"`
   * @returns `this` for chaining
   */
  lineJoin(
    join: "arcs" | "bevel" | "miter" | "miter-clip" | "round",
  ): Attributes {
    this.styleAttributes["stroke-linejoin"] = join
    return this
  }

  /**
   * Sets the miter limit for stroke line joins.
   *
   * @param limit - The miter limit ratio
   * @returns `this` for chaining
   */
  miterLimit(limit: number): Attributes {
    if (finite(limit, "miter limit") < 1) {
      throw new RangeError("miter limit must be at least 1")
    }
    this.styleAttributes["stroke-miterlimit"] = limit
    return this
  }

  /**
   * Sets the stroke dash pattern.
   *
   * @param dashes - Alternating dash and gap lengths in viewBox units
   * @returns `this` for chaining
   */
  dashArray(...dashes: number[]): Attributes {
    for (const dash of dashes) nonNegative(dash, "dash length")
    this.styleAttributes["stroke-dasharray"] = dashes.join(" ")
    return this
  }

  /**
   * Sets the stroke dash offset.
   *
   * @param offset - The offset into the dash pattern
   * @returns `this` for chaining
   */
  dashOffset(offset: number) {
    this.styleAttributes["stroke-dashoffset"] = finite(offset, "dash offset")
    return this
  }

  /**
   * Sets the font size, in the drawing's coordinate units.
   *
   * Note: with the default `0`-to-`1` viewBox, `0.1` is a tenth of the
   * drawing's width, not ten pixels.
   *
   * @param size - The font size in viewBox units
   * @returns `this` for chaining
   */
  fontSize(size: number): Attributes {
    this.styleAttributes["font-size"] = nonNegative(size, "font size")
    return this
  }

  /**
   * Sets the font family.
   *
   * @param family - A CSS font family list, e.g. `"Helvetica, sans-serif"`
   * @returns `this` for chaining
   */
  fontFamily(family: string): Attributes {
    this.styleAttributes["font-family"] = family
    return this
  }

  /**
   * Sets the font weight.
   *
   * @param weight - A numeric weight (e.g. `700`) or a CSS keyword
   * @returns `this` for chaining
   */
  fontWeight(
    weight: number | "normal" | "bold" | "lighter" | "bolder",
  ): Attributes {
    if (typeof weight === "number") {
      if (finite(weight, "font weight") < 1 || weight > 1000) {
        throw new RangeError("font weight must be between 1 and 1000")
      }
    }
    this.styleAttributes["font-weight"] = weight
    return this
  }

  /**
   * Sets the font style.
   *
   * @param style - `"normal"`, `"italic"` or `"oblique"`
   * @returns `this` for chaining
   */
  fontStyle(style: "normal" | "italic" | "oblique"): Attributes {
    this.styleAttributes["font-style"] = style
    return this
  }

  /**
   * Sets how text is aligned horizontally relative to its anchor point.
   *
   * @param anchor - `"start"`, `"middle"` or `"end"`
   * @returns `this` for chaining
   */
  textAnchor(anchor: "start" | "middle" | "end"): Attributes {
    this.styleAttributes["text-anchor"] = anchor
    return this
  }

  /**
   * Sets how text is aligned vertically relative to its anchor point.
   *
   * @param baseline - A CSS `dominant-baseline` value, e.g. `"middle"` to centre
   *   text on its anchor
   * @returns `this` for chaining
   */
  dominantBaseline(
    baseline:
      | "auto"
      | "middle"
      | "central"
      | "hanging"
      | "text-top"
      | "text-bottom"
      | "alphabetic",
  ): Attributes {
    this.styleAttributes["dominant-baseline"] = baseline
    return this
  }

  /**
   * Sets the spacing added between characters.
   *
   * @param spacing - The extra spacing in viewBox units
   * @returns `this` for chaining
   */
  letterSpacing(spacing: number): Attributes {
    this.styleAttributes["letter-spacing"] = finite(spacing, "letter spacing")
    return this
  }

  /**
   * Fills the element with a gradient defined on the drawing.
   *
   * @param id - The `id` of a gradient created with
   *   {@link SolandraSvg.linearGradient} or {@link SolandraSvg.radialGradient}
   * @returns `this` for chaining
   *
   * @example
   * ```ts
   * s.linearGradient("sky").stop(0, 210, 80, 60).stop(1, 340, 80, 60)
   * s.path(s.A.fillGradient("sky")).rect(s.meta.center, 0.8, 0.4)
   * ```
   */
  fillGradient(id: string): Attributes {
    this.styleAttributes["fill"] = `url(#${id})`
    return this
  }

  /**
   * Strokes the element with a gradient defined on the drawing.
   *
   * @param id - The `id` of a gradient created with
   *   {@link SolandraSvg.linearGradient} or {@link SolandraSvg.radialGradient}
   * @returns `this` for chaining
   */
  strokeGradient(id: string): Attributes {
    this.styleAttributes["stroke"] = `url(#${id})`
    return this
  }

  /**
   * Sets a CSS class name on the element.
   *
   * @param name - The class name
   * @returns `this` for chaining
   */
  class(name: string): Attributes {
    this.attributes["class"] = name
    return this
  }

  /**
   * Sets the element ID.
   *
   * @param name - The ID string
   * @returns `this` for chaining
   */
  id(name: string): Attributes {
    this.attributes["id"] = name
    return this
  }

  /**
   * Applies SVG transformations to the element.
   *
   * @param transformations - A {@link Transform} instance describing the transformations
   * @returns `this` for chaining
   */
  transform(transformations: Transform): Attributes {
    this.attributes["transform"] = transformations.string
    return this
  }

  /**
   * Sets the transform origin for the element.
   *
   * @param location - A {@link Point2D} or the string `"center"`
   * @returns `this` for chaining
   */
  transformOrigin(location: Point2D | "center"): Attributes {
    if (typeof location === "string") {
      this.attributes["transform-origin"] = location
    } else {
      checkPoint(location)
      this.attributes["transform-origin"] = `${location[0]} ${location[1]}`
    }
    return this
  }

  /**
   * Creates a deep copy of this Attributes instance.
   *
   * @returns A new {@link Attributes} with the same values
   */
  clone(): Attributes {
    const newAttr = new Attributes()
    newAttr.attributes = { ...this.attributes }
    newAttr.styleAttributes = { ...this.styleAttributes }
    return newAttr
  }

  /**
   * Serialises all attributes and inline styles into an SVG attribute string.
   *
   * Returns a leading space followed by the attributes if any are set,
   * or an empty string if no attributes have been configured.
   */
  get string(): string {
    const styleAttributeEntries = Object.entries(this.styleAttributes)
    // don't want unnecessary spaces if either or both are missing
    let attrString = [
      Object.entries(this.attributes)
        .map(([k, v]) => `${k}="${escapeAttribute(v)}"`)
        .join(" "),
      styleAttributeEntries.length > 0
        ? `style="${styleAttributeEntries
            .map(([k, v]) => `${k}:${escapeAttribute(v)};`)
            .join(" ")}"`
        : "",
    ]
      .filter((item) => item.length > 0)
      .join(" ")

    if (attrString.length > 0) attrString = " " + attrString
    return attrString
  }

  /**
   * Creates an {@link Attributes} preset for stroked paths with no fill.
   *
   * Defaults: no fill, stroke width `0.005`, black stroke.
   */
  static get stroked(): Attributes {
    return new Attributes().noFill().strokeWidth(0.005).stroke(0, 0, 0)
  }

  /**
   * Creates an {@link Attributes} preset with a black fill.
   *
   * Useful when the rendering context does not apply a default fill.
   */
  static get filled(): Attributes {
    return new Attributes().fill(0, 0, 0)
  }

  /**
   * Creates an {@link Attributes} instance with only a transform applied.
   *
   * @param transformations - The {@link Transform} to apply
   * @returns A new {@link Attributes} with the given transform
   */
  static transform(transformations: Transform): Attributes {
    return new Attributes().transform(transformations)
  }

  /**
   * Creates an empty {@link Attributes} instance with no attributes set.
   */
  static get empty() {
    return new Attributes()
  }
}
