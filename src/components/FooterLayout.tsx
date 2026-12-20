export function FooterLayout({ children }: { children: React.ReactNode }) {
  return (
    <footer className="p-4 border-t bg-muted text-sm">
      <div className="container mx-auto px-4 py-8 max-w-[800px]">
        {children}
      </div>
    </footer>
  )
}
