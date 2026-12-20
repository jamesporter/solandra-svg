import { Canvas, useThree } from "@react-three/fiber"
import { useLayoutEffect, useRef } from "react"
import type { Group } from "three"
import { maxTurn, scrollPose } from "./scrollPose"
import { Laptop } from "./Laptop"
import { Plotter, type PlotterProps } from "./Plotter"

type Props = PlotterProps & {
  src: string
  stacked: boolean
  motion: MediaQueryList
  visible: boolean
  onReady: (ready: boolean) => void
}

function Workbench({
  src,
  stacked,
  motion,
  visible,
  onReady,
  ...props
}: Props) {
  const laptop = useRef<Group>(null)
  const plotter = useRef<Group>(null)
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const width = useThree((state) => state.viewport.width)
  const scale = width / (stacked ? 6.25 : 12.5)

  useLayoutEffect(() => {
    function update() {
      const { top, height } = canvas.getBoundingClientRect()
      const scroll = motion.matches ? 0 : window.scrollY
      const pose = (fraction: number) =>
        scrollPose(top + height * fraction, scroll, window.innerHeight)
      const screen = pose(stacked ? 0.25 : 0.5)
      const paper = stacked ? pose(0.75) : screen
      if (!laptop.current || !plotter.current) return
      // Turn around each device's own upright axis before applying the
      // viewing tilt. Scale the base offsets to keep the zoom centred.
      laptop.current.rotation.set(0.34, 0.32 - screen.turn, 0)
      laptop.current.position.y = -1.37 * screen.scale
      laptop.current.scale.setScalar(screen.scale)

      // Look down on the bed and square up its rails at peak zoom.
      plotter.current.rotation.set(0.91, paper.turn - maxTurn, 0)
      plotter.current.position.y = -0.12 * paper.scale
      plotter.current.scale.setScalar(paper.scale)
      invalidate()
    }

    function syncMotion() {
      update()
      if (motion.matches) window.removeEventListener("scroll", update)
      else window.addEventListener("scroll", update, { passive: true })
    }
    if (!visible) return
    syncMotion()
    window.addEventListener("resize", update)
    motion.addEventListener("change", syncMotion)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      motion.removeEventListener("change", syncMotion)
    }
  }, [canvas, invalidate, motion, stacked, visible, width])

  return (
    <>
      <hemisphereLight args={["#eff1ff", "#a5a1d3", 1.45]} />
      <directionalLight position={[2, 7, 4]} intensity={2.55} color="#fffbf6" />
      <directionalLight
        position={[-4, 3, -5]}
        intensity={4.4}
        color="#8796ff"
      />
      <directionalLight position={[5, 1, 0]} intensity={1.6} color="#e3bcff" />
      <group scale={scale}>
        <group position={stacked ? [0, 2.7, 0] : [-3.01, 0, 0]}>
          <group ref={laptop}>
            <Laptop src={src} onReady={onReady} />
          </group>
        </group>
        <group position={stacked ? [0, -2.7, 0] : [3.01, 0, 0]}>
          <group ref={plotter}>
            <Plotter {...props} />
          </group>
        </group>
      </group>
    </>
  )
}

export default function Scene(props: Props) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 1600], near: 0.1, far: 4000 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      flat
      dpr={[1, 2]}
      frameloop="demand"
      aria-hidden="true"
    >
      <Workbench {...props} />
    </Canvas>
  )
}
