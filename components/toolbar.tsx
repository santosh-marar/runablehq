"use client"

import React, { useRef } from "react"
import { useComponentContext } from "@/context/component-context"
import {
  downloadJSON,
  downloadCode,
  componentToTSX,
} from "@/lib/component-utils"
import { Button } from "@/components/ui/button"
import {
  Download,
  Upload,
  RotateCcw,
  Code2,
  FileJson,
  Braces,
} from "lucide-react"
import SingInGoogle from "@/components/sign-in-google"

interface ToolbarProps {
  onOpenCodeImport: () => void
}

export function Toolbar({ onOpenCodeImport }: ToolbarProps) {
  const { state, exportJSON, importJSON, reset } = useComponentContext()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExportJSON = () => {
    const json = exportJSON()
    downloadJSON("component.json", json)
  }

  const handleExportCode = () => {
    const code = componentToTSX(state.root)
    const wrappedCode = `export default function Component() {
  return (
    <>
${code
  .split("\n")
  .map((line) => `      ${line}`)
  .join("\n")}
    </>
  );
}`
    downloadCode("component.tsx", wrappedCode)
  }

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        importJSON(content)
      }
      reader.readAsText(file)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="flex items-center gap-3 border-b border-slate-200 bg-white p-4">
      <h1 className="mr-auto text-lg font-bold text-background">
        Component Editor
      </h1>
      <div className="flex items-center gap-2">
        <Button
          onClick={onOpenCodeImport}
          variant="outline"
          size="sm"
          className="flex items-center gap-2 text-xs"
        >
          <Braces size={16} />
          Import Code
        </Button>

        <Button
          onClick={handleExportJSON}
          variant="outline"
          size="sm"
          className="flex items-center gap-2 text-xs"
        >
          <FileJson size={16} />
          Export JSON
        </Button>

        <Button
          onClick={handleExportCode}
          variant="outline"
          size="sm"
          className="flex items-center gap-2 text-xs"
        >
          <Code2 size={16} />
          Export TSX
        </Button>

        <Button
          onClick={handleImportClick}
          variant="outline"
          size="sm"
          className="flex items-center gap-2 text-xs"
        >
          <Upload size={16} />
          Import
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImportJSON}
          className="hidden"
        />

        <Button
          onClick={reset}
          variant="outline"
          size="sm"
          className="flex items-center gap-2 text-xs"
        >
          <RotateCcw size={16} />
          Reset
        </Button>
      </div>
      <SingInGoogle />
    </div>
  )
}
