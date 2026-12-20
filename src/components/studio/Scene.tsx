import { Canvas, useThree } from "@react-three/fiber"
import { Laptop } from "./Laptop"
import { Plotter, type PlotterProps } from "./Plotter"

type Props = PlotterProps & {
  src: string
  stacked: boolean
  onReady: (ready: boolean) => void
}

function Workbench({ src, stacked, onReady, ...props }: Props) {
  const width = useThree((state) => state.viewport.width)
  const scale = width / (stacked ? 6.25 : 12.5)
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
          <Laptop src={src} onReady={onReady} />
        </group>
        <group position={stacked ? [0, -2.7, 0] : [3.01, 0, 0]}>
          <Plotter {...props} />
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
