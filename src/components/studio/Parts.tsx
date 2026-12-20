import { extend } from "@react-three/fiber"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { CanvasTexture, SRGBColorSpace } from "three"
import { useEffect, useMemo } from "react"

const RoundedBox = extend(RoundedBoxGeometry)
type Vec = [number, number, number]

type Surface = {
  at: Vec
  color: string
  metal?: number
  rotate?: Vec
}

export function Part({
  size,
  at,
  color,
  radius = 0,
  metal = 0.38,
  rotate,
}: Surface & { size: Vec; radius?: number }) {
  return (
    <mesh position={at} rotation={rotate}>
      {radius ? (
        <RoundedBox args={[...size, 2, radius]} />
      ) : (
        <boxGeometry args={size} />
      )}
      <meshStandardMaterial color={color} metalness={metal} roughness={0.36} />
    </mesh>
  )
}

export function Rod({
  at,
  color,
  r,
  h,
  rotate,
  metal = 0.55,
  tip = r,
}: Surface & { r: number; h: number; tip?: number }) {
  return (
    <mesh position={at} rotation={rotate}>
      <cylinderGeometry args={[r, tip, h, 24]} />
      <meshStandardMaterial color={color} metalness={metal} roughness={0.29} />
    </mesh>
  )
}

export function useSurface(
  width: number,
  height: number,
  paint?: (ctx: CanvasRenderingContext2D) => void,
) {
  const material = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")!
    paint?.(ctx)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
    return {
      ctx,
      texture,
      refresh: () => {
        texture.needsUpdate = true
      },
    }
  }, [width, height, paint])
  useEffect(() => () => material.texture.dispose(), [material])
  return material
}

function shadow(ctx: CanvasRenderingContext2D) {
  ctx.filter = "blur(15px)"
  ctx.fillStyle = "black"
  ctx.fillRect(60, 60, 392, 264)
}

export function Shadow({
  at,
  width,
  depth,
  opacity = 0.64,
}: {
  at: Vec
  width: number
  depth: number
  opacity?: number
}) {
  const { texture } = useSurface(512, 384, shadow)
  return (
    <mesh position={at} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width * 1.24, depth * 1.38]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        opacity={opacity}
        toneMapped={false}
      />
    </mesh>
  )
}
