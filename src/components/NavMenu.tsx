import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { ArrowUpRight, Menu } from "lucide-react"
import { ThemeSwitcher } from "./ThemeSwitcher"
import { Link } from "react-router"

const examples = [
  ["/#gallery", "Starter sketches"],
  ["/cut-and-fold", "Cut and fold"],
  ["/favicon", "Favicon design"],
  ["/card", "Seasonal card"],
  ["/one", "Plotter series I"],
  ["/two", "Plotter series II"],
  ["/three", "Plotter series III"],
  ["/four", "Multicolour plots"],
]

function Brand() {
  return (
    <Link to="/" className="brand">
      <svg
        viewBox="0 0 40 40"
        width="36"
        height="36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        aria-hidden="true"
      >
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse
            key={i}
            cx="20"
            cy="20"
            rx="8"
            ry="19"
            transform={`rotate(${i * 18} 20 20)`}
          />
        ))}
      </svg>
      Solandra<span>SVG</span>
    </Link>
  )
}

export function NavMenu() {
  return (
    <header className="site-header">
      <div className="navbar">
        <Brand />
        <NavigationMenu className="links">
          <NavigationMenuList>
            <NavigationMenuItem className="wide-link">
              <NavigationMenuLink asChild>
                <a href="/#playground">Get started</a>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger>
                <span className="wide-link">Examples</span>
                <span className="narrow-link">
                  <Menu aria-label="Menu" size={21} />
                </span>
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid grid-cols-2 w-[min(390px,85vw)] p-2">
                  <li className="narrow-link">
                    <NavigationMenuLink asChild>
                      <a href="/#playground">Get started</a>
                    </NavigationMenuLink>
                  </li>
                  <li className="narrow-link">
                    <NavigationMenuLink asChild>
                      <Link to="/api">API reference</Link>
                    </NavigationMenuLink>
                  </li>
                  {examples.map(([to, title]) => (
                    <li key={to}>
                      <NavigationMenuLink asChild>
                        {to.startsWith("/#") ? (
                          <a href={to}>{title}</a>
                        ) : (
                          <Link to={to}>{title}</Link>
                        )}
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem className="wide-link">
              <NavigationMenuLink asChild>
                <Link to="/api">API reference</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <div className="nav-tools">
          <a
            href="https://github.com/jamesporter/solandra-svg"
            aria-label="GitHub"
            target="_blank"
            rel="noreferrer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              width="19"
              height="19"
              aria-hidden="true"
            >
              <path d="M12 .3a12 12 0 0 0-3.79 23.38c.6.1.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.4-1.34-1.76-1.34-1.76-1.1-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.49 1 .1-.78.42-1.31.76-1.61-2.66-.3-5.47-1.34-5.47-5.94 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18a4.63 4.63 0 0 1 1.24 3.22c0 4.61-2.81 5.63-5.49 5.93.43.37.82 1.11.82 2.24v3.28c0 .32.22.69.83.57A12 12 0 0 0 12 .3Z" />
            </svg>
            <span className="wide-link">GitHub</span>
            <ArrowUpRight className="wide-link" size={14} />
          </a>
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  )
}
