import { writeFileSync } from "node:fs"
import { SolandraSvg } from "solandra-svg"

const s = new SolandraSvg(800, 500, 42)
s.times(40, (i) => {
  const t = i / 40
  const y = 0.1 + 0.425 * t
  const bend = 0.85 - t + s.random() * 0.08
  s.strokedPath(a => a.stroke(195 + 150 * t, 80, 48))
    .moveTo([0.06, y])
    .cubicTo([0.38, bend], [0.62, 0.625 - bend], [0.94, y])
})

writeFileSync("ribbon.svg", s.image)
