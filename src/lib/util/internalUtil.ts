/**
 * Indents a line of text with spaces (2 spaces per indentation level).
 *
 * @param line - The text to indent
 * @param amount - The number of indentation levels
 * @returns The indented text string
 * @internal
 */
export function indent(line: string, amount: number) {
  return "  ".repeat(amount) + line
}

// XML 1.0 excludes most control characters and lone UTF-16 surrogates.
// Replace them before XML escaping or URI encoding, preserving valid pairs.
const invalidXml = /[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu

/**
 * Escapes a value for use inside a double-quoted XML attribute.
 *
 * Without this, a user-supplied `id` or `class` containing a quote or an
 * ampersand would produce markup no SVG renderer can parse.
 *
 * @param value - The raw attribute value
 * @returns The value with `&`, `<`, `>` and `"` replaced by entity references
 * @internal
 */
export function escapeAttribute(value: string | number): string {
  return escapeText(String(value)).replace(/"/g, "&quot;")
}

/**
 * Escapes a value for use as XML text content.
 *
 * Text drawn with {@link SolandraSvg.text} is user-supplied, so an ampersand or
 * an angle bracket in it would otherwise produce markup no SVG renderer can
 * parse.
 *
 * @param value - The raw text
 * @returns The text with `&`, `<` and `>` replaced by entity references
 * @internal
 */
export function escapeText(value: string): string {
  return value
    .replace(invalidXml, "\uFFFD")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}
