import { writeFileSync } from "node:fs"
import { SolandraSvg } from "solandra-svg"

// A square drawing with a 10% border for the pen.
const s = new SolandraSvg(600, 600, 1)
s.times(24, i => {
  const angle = i * Math.PI / 70
  const size = 0.8 * 0.91 ** i
  s.strokedPath(a => a.strokeWidth(0.002)
    .transform(s.T.rotate(angle, 0.5, 0.5)))
    .rect(s.meta.center, size, size)
    .close()
})

writeFileSync("plot.svg", s.image)
