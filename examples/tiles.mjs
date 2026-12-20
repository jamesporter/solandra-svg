import { writeFileSync } from "node:fs"
import { SolandraSvg } from "solandra-svg"

const s = new SolandraSvg(600, 600, 17)
s.path(s.A.fill(41, 80, 93)).rect(s.meta.center, 1, 1)

s.forTiling({ n: 6, margin: 0.08 }, ([x, y], [size], center) => {
  const hue = s.sample([175, 210, 350, 12])
  const turn = s.uniformRandomInt({ to: 3 }) * Math.PI / 2
  const style = s.A.fill(hue, 75, 42)
    .transform(s.T.rotate(turn, ...center))
  s.path(style).moveTo([x, y])
    .lineTo([x + size, y])
    .arcTo([x, y + size], { sweep: true })
    .close()
})

writeFileSync("tiles.svg", s.image)
