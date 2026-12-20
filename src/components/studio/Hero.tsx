import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import {
  ArrowDown,
  Check,
  Copy,
  Download,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
} from "lucide-react"
import { toast } from "sonner"
import { defaults, makePlot, type Settings } from "./art"

import laptop from "./laptop.webp"
import plotter from "./plotter.webp"

const Scene = lazy(() => import("./Scene"))

function supportsWebGL() {
  const context = document.createElement("canvas").getContext("webgl2")
  context?.getExtension("WEBGL_lose_context")?.loseContext()
  return !!context
}

function useMedia(query: string) {
  const [matches, set] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const sync = () => set(media.matches)
    media.addEventListener("change", sync)
    sync()
    return () => media.removeEventListener("change", sync)
  }, [query])
  return matches
}

class SceneBoundary extends Component<{
  children: ReactNode
  onError: () => void
}> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Install() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(id)
  }, [copied])
  async function copy() {
    try {
      await navigator.clipboard.writeText("npm install solandra-svg")
      setCopied(true)
    } catch {
      toast.error("Select and copy the install command manually.")
    }
  }
  return (
    <button
      className="install"
      aria-label={copied ? "Copied" : "Copy npm install solandra-svg"}
      onClick={() => void copy()}
    >
      <span>$</span> npm install solandra-svg{" "}
      {copied ? <Check size={16} /> : <Copy size={16} />}
    </button>
  )
}

function Contours() {
  return (
    <svg
      className="contours"
      viewBox="0 0 1440 640"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 34 }, (_, i) => (
        <path
          key={i}
          d={`M -60 ${65 + i * 6} C 140 ${190 + i * 9} 135 ${520 - i * 5} 386 ${420 + i * 7} S 860 ${290 + i * 6} 1075 ${445 + i * 3} S 1335 ${30 + i * 6} 1500 ${132 + i * 7}`}
        />
      ))}
    </svg>
  )
}

interface Props {
  src: string
  settings: Settings
  setSettings: (value: Settings) => void
}

export function Hero({ src, settings, setSettings }: Props) {
  const plot = useMemo(() => makePlot(), [])
  const plotSrc = useMemo(() => plot.drawing.imageSrc(), [plot])
  const stacked = useMedia("(max-width: 700px)")
  const [motion] = useState(() =>
    matchMedia("(prefers-reduced-motion: reduce)"),
  )
  const [playing, setPlaying] = useState(!motion.matches)
  const [restart, restartPlot] = useState(0)
  const [renderer, setRenderer] = useState<"idle" | "webgl" | "fallback">(
    "idle",
  )
  const [visible, setVisible] = useState(true)
  const [ready, setReady] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Load the 3D bundle only when the scene comes into view on a capable device.
    let checked = false
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (!checked && entry.isIntersecting) {
        checked = true
        setRenderer(supportsWebGL() ? "webgl" : "fallback")
      }
    })
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const stop = () => {
      if (motion.matches) setPlaying(false)
    }
    motion.addEventListener("change", stop)
    return () => motion.removeEventListener("change", stop)
  }, [motion])
  function shuffle() {
    setSettings({
      ...settings,
      seed: (settings.seed % 100) + 1,
      hue: (settings.hue + 61) % 360,
    })
  }
  function replay() {
    restartPlot((n) => n + 1)
    setPlaying(true)
  }
  // The stills are frames of the same orthographic scene. Keep the SVG
  // interactive while WebGL starts and on devices without a renderer.
  const fallback = (
    <div className="fallback" hidden={ready && renderer === "webgl"}>
      <div className="still">
        <img src={laptop} alt="" />
        {settings !== defaults && (
          <img className="still-screen" src={src} alt="" />
        )}
      </div>
      <img className="still" src={plotter} alt="" />
    </div>
  )
  return (
    <section className="studio-hero">
      <Contours />
      <div className="hero-intro">
        <h1>
          Draw with <em>code.</em>
        </h1>
        <p>
          A zero-dependency TypeScript library for generative SVG art
          <br className="desktop-break" /> and pen plotting.
        </p>
        <div className="hero-actions">
          <a href="#playground">
            Get started <ArrowDown size={17} />
          </a>
          <Install />
        </div>
      </div>
      <div className="bench" ref={stage}>
        <div
          className="models"
          role="img"
          aria-label="A laptop displays a ribbon of coloured curves next to a pen plotter tracing a single blue line."
        >
          {fallback}
          {renderer === "webgl" && (
            <SceneBoundary onError={() => setRenderer("fallback")}>
              <Suspense fallback={null}>
                <Scene
                  {...{ plot, src, stacked, restart, motion, visible }}
                  onReady={setReady}
                  running={playing && visible}
                />
              </Suspense>
            </SceneBoundary>
          )}
        </div>
        <div className="device-caption digital">
          <span>On screen</span>
          <button
            onClick={shuffle}
            title="Shuffle the live sketch"
            aria-label="Shuffle the live sketch"
          >
            <Shuffle />
          </button>
          <a
            href={src}
            download="ribbon.svg"
            aria-label="Download screen SVG"
            title="Download screen SVG"
          >
            <Download />
          </a>
        </div>
        <div className="device-caption physical">
          <span>On paper</span>
          {renderer === "webgl" && (
            <>
              <button
                onClick={() => setPlaying(!playing)}
                title={playing ? "Pause plotter" : "Play plotter"}
                aria-label={playing ? "Pause plotter" : "Play plotter"}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button
                onClick={replay}
                title="Restart plot"
                aria-label="Restart plot"
              >
                <RotateCcw />
              </button>
            </>
          )}
          <a
            href={plotSrc}
            download="spirograph.svg"
            aria-label="Download plot SVG"
            title="Download plot SVG"
          >
            <Download />
          </a>
        </div>
      </div>
    </section>
  )
}
