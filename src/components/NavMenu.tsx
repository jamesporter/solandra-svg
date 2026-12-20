import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { cn } from "@/lib/utils"
import { ThemeSwitcher } from "./ThemeSwitcher"
import { forwardRef } from "react"
import { Link } from "react-router"

const examples: {
  title: string
  to: string
  description: string
  new?: boolean
}[] = [
  {
    to: "/cut-and-fold",
    title: "Cut and Fold",
    description: "Building cut and fold designs",
    new: true,
  },
  {
    to: "/favicon",
    title: "Favicon",
    description: "A favicon for Solandra-SVG",
    new: true,
  },
  {
    to: "/one",
    title: "First Set for Plotter",
    description: "First set of prints for the plotter",
  },
  {
    to: "/two",
    title: "Second Set for Plotter",
    description: "Second set of prints for the plotter",
  },
  {
    to: "/three",
    title: "Third Set for Plotter",
    description: "Third set of prints for the plotter",
  },
  {
    to: "/four",
    title: "Multi coloured plots",
    description: "Plots designed to use more than one colour",
  },
  {
    to: "/card",
    title: "Card",
    description: "Seasonal card example",
  },
]

export function NavMenu() {
  return (
    <div className="px-1.5 py-3 sm:p-4 flex flex-row items-center justify-between gap-2 sm:gap-4 bg-gradient-to-r from-sky-300 via-amber-300 to-rose-300 dark:from-sky-950 dark:via-amber-950 dark:to-rose-950">
      <NavigationMenu>
        <NavigationMenuList>
          <li className="hidden sm:block">
            <Link to="/" className="font-semibold mr-4 text-lg lg:text-xl">
              <span className="text-sky-800 dark:text-sky-200">
                Solandra-SVG
              </span>
            </Link>
          </li>
          <NavigationMenuItem>
            <NavigationMenuLink
              asChild
              className={cn(navigationMenuTriggerStyle(), "max-sm:px-2")}
            >
              <Link to="/">
                <span className="hidden sm:inline">Introduction</span>
                <span className="sm:hidden">Home</span>
              </Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              asChild
              className={cn(navigationMenuTriggerStyle(), "max-sm:px-2")}
            >
              <Link to="/api">
                <span className="hidden sm:inline">API Reference</span>
                <span className="sm:hidden">API</span>
              </Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger className="max-sm:px-2">
              Examples
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[min(400px,85vw)] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                {examples.map((item) => (
                  <ListItem
                    key={item.title}
                    title={item.title}
                    to={item.to}
                    isNew={item.new}
                  >
                    {item.description}
                  </ListItem>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem className="hidden md:block">
            <NavigationMenuLink
              href="https://github.com/jamesporter/solandra-svg"
              target="_blank"
              className={cn(navigationMenuTriggerStyle(), "max-sm:px-2")}
            >
              GitHub
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      <ThemeSwitcher />
    </div>
  )
}

const ListItem = forwardRef(
  (
    {
      className,
      title,
      to,
      children,
      isNew,
      ...props
    }: {
      className?: string
      title: string
      children: string
      to: string
      isNew?: boolean
    },
    ref,
  ) => {
    return (
      <li>
        <NavigationMenuLink asChild>
          <Link
            ref={ref as any}
            to={to}
            className={cn(
              "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground relative",
              className,
            )}
            {...props}
          >
            <div className="text-sm font-medium leading-none text-sky-700 dark:text-sky-300">
              {title}
              {isNew && (
                <div className="absolute top-2 right-2 bg-sky-600 text-sky-50 dark:bg-sky-500 dark:text-sky-950 py-1 px-2 rounded-full">
                  New
                </div>
              )}
            </div>
            <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
              {children}
            </p>
          </Link>
        </NavigationMenuLink>
      </li>
    )
  },
)
ListItem.displayName = "ListItem"
