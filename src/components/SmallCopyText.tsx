import { CopyButton } from "./CopyButton"

export function SmallCopyText({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-2 text-sky-950 dark:bg-sky-950 dark:text-sky-100">
      <code className="flex-1 text-xs sm:text-sm">{text}</code>
      <CopyButton text={text} label={`Copy ${text}`} />
    </div>
  )
}
