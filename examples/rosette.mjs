import { writeFileSync } from "node:fs"
import { SolandraSvg } from "solandra-svg"

const s = new SolandraSvg(600, 600, 7)
s.path(s.A.fill(232, 55, 15)).rect(s.meta.center, 1, 1)

s.times(24, i => {
  const angle = i * Math.PI / 24
  const style = s.A.noFill()
    .stroke(15 + 3 * i, 95, 67)
    .strokeWidth(0.004)
    .transform(s.T.rotate(angle, 0.5, 0.5))
  s.path(style).ellipse(s.meta.center, 0.83, 0.31)
})

writeFileSync("rosette.svg", s.image)
