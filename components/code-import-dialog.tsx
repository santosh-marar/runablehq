"use client"

import React, { useState } from "react"
import { useComponentContext } from "@/context/component-context"
import { parseJSXString, parsedJSXToComponentElement } from "@/lib/jsx-parser"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface CodeImportDialogProps {
  isOpen: boolean
  onClose: () => void
}

export function CodeImportDialog({ isOpen, onClose }: CodeImportDialogProps) {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const { importComponent } = useComponentContext()

  const handleImport = () => {
    try {
      setError("")

      // Parse the JSX code
      const parsed = parseJSXString(code)
      if (!parsed) {
        setError("Failed to parse the code. Make sure it's valid JSX.")
        return
      }

      // Convert to ComponentElement
      const component = parsedJSXToComponentElement(parsed, "root")

      // Import it
      importComponent(component)

      // Reset and close
      setCode("")
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred while parsing the code"
      )
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 p-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Import React Component
          </h2>
          <button onClick={onClose} className="rounded p-1 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        {/* <div className="space-y-4 p-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Paste your React component code
            </label>
            <textarea
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                setError("")
              }}
              placeholder={`Example:
export default function MyComponent() {
  return (
    <div style={{ padding: '20px' }}>
      <h2>Hello World</h2>
      <p>This is a paragraph</p>
      <button>Click me</button>
    </div>
  )
}`}
              className="h-64 w-full rounded border border-slate-300 p-3 font-mono text-sm"
            />
          </div>

          {error && (
            <div className="rounded bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="text-xs text-slate-500">
            <p>
              <strong>Supported:</strong> Basic JSX with div, button, h1-h6, p,
              input, span
            </p>
            <p>
              <strong>Styling:</strong> Inline style props with camelCase
              properties
            </p>
          </div>
        </div> */}

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
          <Button onClick={onClose} variant="outline" className="text-sm">
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={!code.trim()}
            className="text-sm"
          >
            Import
          </Button>
        </div>
      </div>
    </div>
  )
}
