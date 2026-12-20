import { NavMenu } from "./NavMenu"

export function PageLayout({
  children,
  intro,
}: {
  children: React.ReactNode
  intro?: React.ReactNode
}) {
  return (
    <>
      <NavMenu />
      <main>
        {intro}
        <div className="guide mx-auto px-5 py-8 max-w-[800px]">{children}</div>
      </main>
    </>
  )
}
