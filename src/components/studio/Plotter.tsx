import { useLayoutEffect, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import {
  DoubleSide,
  BufferAttribute,
  CatmullRomCurve3,
  Vector3,
  type Group,
  type Mesh,
} from "three"
import { Part, Rod, Shadow, useSurface } from "./Parts"
import type { Plot } from "./art"

const silver = "#d4d9eb"
const alloy = "#747989"
const frame = "#242733"
const rubber = "#10121c"
const orange = "#ff5721"
const alongZ: [number, number, number] = [Math.PI / 2, 0, 0]
const alongX: [number, number, number] = [0, 0, Math.PI / 2]
const width = 3.92
const height = 2.8
const paperY = 0.206

function Screw({ x, z, y }: { x: number; z: number; y: number }) {
  return (
    <group position={[x, y, z]}>
      <Rod at={[0, 0, 0]} h={0.026} r={0.05} color={silver} />
      <Rod at={[0, 0.015, 0]} h={0.006} r={0.025} color={rubber} />
    </group>
  )
}

function Frame() {
  return (
    <>
      <Shadow at={[0, 0, 0]} width={4.95} depth={3.6} />
      <Part
        at={[0, 0.106, 0]}
        size={[4.84, 0.176, 3.57]}
        radius={0.065}
        color="#33374a"
      />
      <Part at={[0, 0.194, 0]} size={[4.31, 0.015, 3.19]} color="#54596a" />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Part
            at={[0, 0.238, side * 1.69]}
            size={[4.83, 0.137, 0.19]}
            radius={0.027}
            color={frame}
          />
          <Part
            at={[0, 0.307, side * 1.69]}
            size={[4.38, 0.008, 0.032]}
            color={alloy}
          />
          <Part
            at={[0, 0.175, side * 1.789]}
            size={[4.75, 0.035, 0.012]}
            color={rubber}
          />
          <Part
            at={[side * 2.26, 0.238, 0]}
            size={[0.34, 0.17, 3.62]}
            radius={0.025}
            color={frame}
          />
          <Rod
            at={[side * 2.22, 0.405, 0]}
            r={0.049}
            h={3.3}
            rotate={alongZ}
            color={silver}
          />
          <Part
            at={[side * 2.355, 0.35, 0]}
            size={[0.061, 0.055, 3.15]}
            color={rubber}
          />
          {[-1, 1].map((end) => (
            <group key={end}>
              <Part
                at={[side * 2.26, 0.346, end * 1.64]}
                size={[0.404, 0.336, 0.38]}
                radius={0.041}
                color={frame}
              />
              <Part
                at={[side * 2.26, 0.52, end * 1.64]}
                size={[0.36, 0.027, 0.332]}
                radius={0.012}
                color={alloy}
              />
              <Screw x={side * 2.26} y={0.545} z={end * 1.64} />
              <Part
                at={[side * 1.78, paperY + 0.01, end * 1.38]}
                size={[0.27, 0.026, 0.18]}
                radius={0.01}
                color={frame}
              />
              <Part
                at={[side * 1.78, paperY + 0.031, end * 1.4]}
                size={[0.15, 0.02, 0.12]}
                color={silver}
              />
            </group>
          ))}
        </group>
      ))}
      <Part
        at={[-1.68, 0.245, 1.795]}
        size={[0.36, 0.052, 0.02]}
        color={rubber}
      />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-1.78 + 0.093 * i, 0.245, 1.81]}>
          <sphereGeometry args={[0.024, 10, 8]} />
          <meshBasicMaterial color={i === 2 ? "#ff8551" : "#88ffef"} />
        </mesh>
      ))}
    </>
  )
}

function Pen() {
  return (
    <>
      <Part
        at={[0, 0.62, 0.08]}
        size={[0.4, 0.36, 0.3]}
        radius={0.04}
        color={rubber}
      />
      <Part
        at={[0, 0.63, 0.27]}
        size={[0.29, 0.3, 0.21]}
        radius={0.024}
        color={orange}
        metal={0.08}
      />
      <Part
        at={[0, 0.7, 0.348]}
        size={[0.31, 0.092, 0.25]}
        radius={0.034}
        color={frame}
      />
      <Rod
        at={[0, 0.88, 0.36]}
        h={0.91}
        r={0.086}
        color="#e2e2f0"
        metal={0.14}
      />
      <Rod at={[0, 1.26, 0.36]} h={0.32} r={0.1} color="#171a29" />
      <Rod
        at={[0, 1.377, 0.36]}
        h={0.053}
        r={0.104}
        color={orange}
        metal={0.1}
      />
      <Rod at={[0, 0.484, 0.36]} h={0.115} r={0.132} color={frame} />
      <Rod at={[0, 0.359, 0.36]} h={0.15} r={0.081} tip={0.029} color={alloy} />
      <Rod at={[0, 0.25, 0.36]} h={0.089} r={0.024} color="#141520" />
      <Rod at={[0, 0.81, 0.36]} h={0.048} r={0.092} color="#445adc" />
      <Screw x={0.127} y={0.812} z={0.045} />
      <Screw x={-0.127} y={0.812} z={0.045} />
    </>
  )
}

function Bridge() {
  return (
    <>
      <Shadow width={4.26} depth={0.38} at={[0, 0.213, 0.04]} opacity={0.3} />
      <Part
        at={[0, 0.58, -0.093]}
        size={[4.58, 0.205, 0.195]}
        radius={0.017}
        color={frame}
      />
      <Part at={[0, 0.692, -0.09]} size={[4.39, 0.01, 0.034]} color={silver} />
      <Rod
        at={[0, 0.675, 0.062]}
        h={4.47}
        r={0.045}
        rotate={alongX}
        color={silver}
      />
      <Rod
        at={[0, 0.51, 0.062]}
        h={4.47}
        r={0.04}
        rotate={alongX}
        color={alloy}
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Part
            at={[2.23 * side, 0.539, 0]}
            size={[0.41, 0.403, 0.55]}
            radius={0.044}
            color={frame}
          />
          <Part
            at={[2.23 * side, 0.74, 0]}
            size={[0.34, 0.041, 0.48]}
            radius={0.02}
            color="#4c5267"
          />
          <Part
            at={[2.23 * side, 0.549, 0.28]}
            size={[0.338, 0.224, 0.045]}
            radius={0.02}
            color={rubber}
          />
          <Part
            at={[2.23 * side, 0.549, 0.31]}
            size={[0.24, 0.035, 0.015]}
            color={orange}
          />
          <Screw x={side * 2.23} y={0.77} z={-0.142} />
          <Screw x={side * 2.23} y={0.77} z={0.142} />
        </group>
      ))}
    </>
  )
}

// The flexible cable follows the carriage. Reuse its vertices as the pen
// travels so the WebGL buffers stay allocated throughout the pass.
function Cable({ pen }: { pen: React.RefObject<Group | null> }) {
  const mesh = useRef<Mesh>(null)
  useFrame(() => {
    if (!mesh.current || !pen.current) return
    const x = pen.current.position.x
    const curve = new CatmullRomCurve3([
      new Vector3(-2.26, 0.64, -0.17),
      new Vector3(-2.37, 1.03, -0.32),
      new Vector3(-1.65, 1.23, -0.38),
      new Vector3(x - 0.2, 1.02, -0.23),
      new Vector3(x, 0.76, 0),
    ])
    const pos = mesh.current.geometry.attributes.position as BufferAttribute
    for (let i = 0; i <= 32; i++) {
      const point = curve.getPoint(i / 32)
      const tangent = curve.getTangent(i / 32)
      for (let j = 0; j <= 6; j++) {
        const a = (j * Math.PI) / 3
        pos.setXYZ(
          i * 7 + j,
          point.x - Math.cos(a) * tangent.y * 0.032,
          point.y + Math.cos(a) * tangent.x * 0.032,
          point.z + Math.sin(a) * 0.032,
        )
      }
    }
    pos.needsUpdate = true
    mesh.current.geometry.computeVertexNormals()
  })
  return (
    <mesh ref={mesh} frustumCulled={false}>
      <planeGeometry args={[1, 1, 6, 32]} />
      <meshStandardMaterial color="#272a39" side={DoubleSide} />
    </mesh>
  )
}

export interface PlotterProps {
  plot: Plot
  running: boolean
  restart: number
}

function drawStroke(
  ctx: CanvasRenderingContext2D,
  plot: Plot,
  cursor: number,
  d: number,
) {
  if (!cursor) {
    ctx.fillStyle = "#fffbef"
    ctx.fillRect(0, 0, 1400, 1000)
    ctx.lineWidth = 2.38
    ctx.strokeStyle = "#162899"
    ctx.lineJoin = "round"
    ctx.lineCap = "round"
  }
  const from = plot.points[cursor]
  ctx.beginPath()
  ctx.moveTo(from[0] * 1400, from[1] * 1400)
  while (cursor + 1 < plot.distance.length && plot.distance[cursor + 1] <= d) {
    const p = plot.points[++cursor]
    ctx.lineTo(p[0] * 1400, p[1] * 1400)
  }
  ctx.stroke()
  return cursor
}

export function Plotter({ plot, running, restart }: PlotterProps) {
  const progress = useRef(running ? 0.66 : 1)
  const { ctx, texture, refresh } = useSurface(1400, 1000)
  const carriage = useRef<Group>(null)
  const pen = useRef<Group>(null)
  const index = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    index.current = 0
    if (restart) progress.current = 0
    invalidate()
  }, [plot, restart, invalidate])
  // Demand rendering stops completely when paused or offscreen. Request
  // a first frame on resume, even when no mesh props have changed.
  useLayoutEffect(() => {
    if (running) {
      if (progress.current >= 1) {
        progress.current = 0
        index.current = 0
      }
      invalidate()
    }
  }, [running, invalidate])
  useFrame((_, delta) => {
    if (!carriage.current || !pen.current) return
    if (running) {
      progress.current += Math.min(delta, 0.08) / 52
      if (progress.current > 1.08) {
        progress.current = 0
        index.current = 0
      }
      invalidate()
    }
    const d = Math.min(1, progress.current) * plot.length
    if (
      index.current > 0 &&
      (index.current === plot.points.length - 1 ||
        plot.distance[index.current + 1] > d)
    )
      return
    index.current = drawStroke(ctx, plot, index.current, d)
    refresh()
    const [x, y] = plot.points[index.current]
    carriage.current.position.z = y * width - height / 2 - 0.36
    pen.current.position.x = (x - 0.5) * width
  }, -1)
  return (
    <group rotation={[0.72, -0.345, 0]} position={[0, -0.12, 0]}>
      <Frame />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, paperY, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <group ref={carriage}>
        <Bridge />
        <group ref={pen}>
          <Pen />
        </group>
        <Cable pen={pen} />
      </group>
    </group>
  )
}
