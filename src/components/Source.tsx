import { Light as SyntaxHighlighter } from "react-syntax-highlighter"
import typescript from "react-syntax-highlighter/dist/esm/languages/hljs/typescript"
import { CopyButton } from "./CopyButton"

SyntaxHighlighter.registerLanguage("typescript", typescript)

export default function Source({
  code,
  filename,
}: {
  code: string
  filename?: string
}) {
  return (
    <div className="sourceContainer">
      <div className="mb-3 flex items-center justify-between gap-2 text-slate-200">
        <span className="font-mono text-xs">{filename ?? "TypeScript"}</span>
        <CopyButton text={code} label={`Copy ${filename ?? "code"}`} />
      </div>
      <SyntaxHighlighter language="typescript" useInlineStyles={false}>
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
