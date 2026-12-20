import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router"
import { Home } from "./Home"

const One = lazy(() => import("./one"))
const Two = lazy(() => import("./two"))
const Three = lazy(() => import("./three"))
const Four = lazy(() => import("./four"))
const Card = lazy(() => import("./card"))
const CutAndFold = lazy(() => import("./CutAndFold"))
const Favicon = lazy(() => import("./FavIcon"))
const APIReference = lazy(() => import("./APIReference"))

export function App() {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-6">
          Loading sketch…
        </p>
      }
    >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/one" element={<One />} />
        <Route path="/two" element={<Two />} />
        <Route path="/three" element={<Three />} />
        <Route path="/four" element={<Four />} />
        <Route path="/card" element={<Card />} />
        <Route path="/cut-and-fold" element={<CutAndFold />} />
        <Route path="/favicon" element={<Favicon />} />
        <Route path="/api" element={<APIReference />} />
      </Routes>
    </Suspense>
  )
}
