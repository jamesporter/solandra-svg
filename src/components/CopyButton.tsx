import { Copy } from "lucide-react"
import { toast } from "sonner"

export function CopyButton({ text, label }: { text: string; label: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Copied to clipboard")
    } catch {
      toast.error(
        "Clipboard unavailable. Select the code and copy it manually.",
      )
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => void copy()}
      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium hover:bg-sky-500/15"
    >
      <Copy className="size-4" /> Copy
    </button>
  )
}
