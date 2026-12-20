import { Check, ChevronDown, Copy } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const commands = {
  pnpm: "pnpm add solandra-svg",
  npm: "npm install solandra-svg",
  yarn: "yarn add solandra-svg",
}
type PackageManager = keyof typeof commands
const storageKey = "solandra-package-manager"

export function readPackageManager(): PackageManager {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === "npm" || saved === "yarn") return saved
  } catch {
    // Storage may be disabled.
  }
  return "pnpm"
}

interface Props {
  manager: PackageManager
  onChange: (manager: PackageManager) => void
}

function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(id)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch {
      toast.error("Select and copy the install command manually.")
    }
  }

  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : `Copy ${command}`}
      onClick={() => void copy()}
    >
      <span>$</span> {command}
      {copied ? <Check size={16} /> : <Copy size={16} />}
    </button>
  )
}

export function InstallCommand({ manager, onChange }: Props) {
  function select(next: PackageManager) {
    onChange(next)
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // Keep the selection for this page even without storage.
    }
  }

  return (
    <div className="install">
      <CopyCommand key={manager} command={commands[manager]} />
      <label title="Choose a package manager">
        <ChevronDown size={16} />
        <select
          aria-label="Package manager"
          value={manager}
          onChange={(event) => select(event.target.value as PackageManager)}
        >
          {Object.keys(commands).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
    </div>
  )
}
