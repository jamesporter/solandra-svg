import { CopyButton } from "./CopyButton"

export function SmallCopyText({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
      <code className="flex-1 text-xs sm:text-sm">{text}</code>
      <CopyButton text={text} label={`Copy ${text}`} />
    </div>
  )
}
