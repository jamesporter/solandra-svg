import { useEffect } from "react"
import { useThree } from "@react-three/fiber"
import { Part, Rod, Shadow, useSurface } from "./Parts"

function keyboard(ctx: CanvasRenderingContext2D) {
  // Draw the keycaps at print resolution on a single recessed surface.
  ctx.scale(2, 2)
  ctx.fillStyle = "#161721"
  ctx.beginPath()
  ctx.roundRect(0, 0, 792, 304, 14)
  ctx.fill()
  const rows = [
    "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◯",
    "` 1 2 3 4 5 6 7 8 9 0 - = delete",
    "tab Q W E R T Y U I O P [ ] \\",
    "caps A S D F G H J K L : ' return",
    "shift Z X C V B N M , . / shift",
    "fn ctrl alt cmd _ cmd alt ◀ ▲ ▶",
  ]
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  rows.forEach((row, i) => {
    const labels = row.split(" ")
    const widths: number[] = labels.map((label) =>
      label === "_" ? 5.4 : label.length > 1 ? 1.65 : 1,
    )
    const step = 778 / widths.reduce((a, b) => a + b)
    let x = 7
    const y = i === 0 ? 6 : 42 + (i - 1) * 51
    labels.forEach((label, j) => {
      const w = widths[j] * step
      const h = i === 0 ? 31 : 45
      ctx.fillStyle = "#05060c"
      ctx.beginPath()
      ctx.roundRect(x, y, w - 5, h + 3, 6)
      ctx.fill()
      const g = ctx.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, "#6a6a81")
      g.addColorStop(0.08, "#303141")
      g.addColorStop(1, "#161824")
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(x, y, w - 5, h, 6)
      ctx.fill()
      ctx.fillStyle = "#eeeef9"
      ctx.font = label.length > 1 ? "11px sans-serif" : "15px sans-serif"
      if (label !== "_") ctx.fillText(label, x + (w - 5) / 2, y + h / 2)
      x += w
    })
  })
}

type ScreenProps = { src: string; onReady: (ready: boolean) => void }

function Display({ src, onReady }: ScreenProps) {
  const { ctx, texture, refresh } = useSurface(1600, 1000)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let frame: number
    const image = new Image()
    image.onload = () => {
      ctx.drawImage(image, 0, 0, 1600, 1000)
      refresh()
      invalidate()
      frame = requestAnimationFrame(() => onReady(true))
    }
    image.src = src
    return () => {
      image.onload = null
      cancelAnimationFrame(frame)
    }
  }, [ctx, src, refresh, invalidate, onReady])
  return (
    <mesh position={[0, 1.458, 0.051]}>
      <planeGeometry args={[4.26, 2.6625]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

export function Laptop(props: ScreenProps) {
  const { texture } = useSurface(1584, 608, keyboard)
  return (
    <group rotation={[0.34, 0.32, 0]} position={[0, -1.37, 0]}>
      <Shadow width={4.6} depth={2.93} at={[0, 0, 0.02]} />
      <Part
        at={[0, 0.094, 0]}
        size={[4.53, 0.146, 2.93]}
        radius={0.072}
        color="#a4aabd"
      />
      <Part
        at={[0, 0.165, 0]}
        size={[4.52, 0.036, 2.905]}
        radius={0.018}
        color="#c0c7d8"
      />
      <Part
        at={[0, 0.158, 1.459]}
        size={[0.74, 0.045, 0.02]}
        radius={0.009}
        color="#565a6b"
      />
      <Part at={[0, 0.184, 0.85]} size={[1.64, 0.006, 1.02]} color="#555c75" />
      <Part at={[0, 0.189, 0.85]} size={[1.62, 0.006, 1]} color="#b8bfd0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.19, -0.49]}>
        <planeGeometry args={[3.87, 1.51]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
      {[-1, 1].map((sign) => (
        <group key={sign}>
          <Part
            at={[sign * 2.092, 0.184, -0.49]}
            size={[0.145, 0.005, 1.42]}
            color="#777e90"
          />
          {[-1, -0.69].map((z) => (
            <Part
              key={z}
              at={[sign * 2.265, 0.11, z]}
              size={[0.009, 0.047, 0.176]}
              color="#171725"
            />
          ))}
        </group>
      ))}
      <Rod
        at={[0, 0.2, -1.377]}
        rotate={[0, 0, Math.PI / 2]}
        h={3.76}
        r={0.072}
        color="#161923"
      />
      <group position={[0, 0.2, -1.39]} rotation={[-0.19, 0, 0]}>
        <Part
          at={[0, 1.445, -0.015]}
          size={[4.53, 2.89, 0.104]}
          radius={0.052}
          color="#ced2e0"
        />
        <Part
          at={[0, 1.444, 0.03]}
          size={[4.48, 2.844, 0.035]}
          radius={0.017}
          color="#121421"
        />
        <Display {...props} />
        <Rod
          at={[0, 2.83, 0.051]}
          rotate={[Math.PI / 2, 0, 0]}
          r={0.022}
          h={0.008}
          color="#535275"
        />
      </group>
    </group>
  )
}
