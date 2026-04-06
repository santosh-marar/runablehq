"use client"

import React, { useEffect, useState } from "react"
import { useEditorContext } from "@/context/editor-context"
import { X, Copy, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"

export function VisualInspector() {
  const { selectedEl, wrapperRef } = useEditorContext()
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!selectedEl) return

    const rect = selectedEl.getBoundingClientRect()
    const wrapperRect = wrapperRef.current?.getBoundingClientRect()

    if (wrapperRect) {
      setPosition({
        top: rect.top - wrapperRect.top,
        left: rect.left - wrapperRect.left,
      })
    }

    setDimensions({
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    })
  }, [selectedEl, wrapperRef])

  if (!selectedEl) return null

  const tagName = selectedEl.tagName.toLowerCase()
  const className = selectedEl.getAttribute("class") || ""
  const id = selectedEl.getAttribute("id") || ""

  const handleCopySelector = () => {
    const selector = id ? `#${id}` : className ? `.${className.split(" ")[0]}` : tagName
    navigator.clipboard.writeText(selector)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {/* Element label box */}
      <div
        className="absolute bg-blue-500 px-2 py-1 text-xs font-semibold text-white rounded shadow-lg"
        style={{
          left: `${position.left}px`,
          top: `${Math.max(0, position.top - 28)}px`,
        }}
      >
        <div className="flex items-center gap-2">
          <span>&lt;{tagName}&gt;</span>
          {dimensions.width && dimensions.height && (
            <span className="text-xs opacity-90">
              {dimensions.width}×{dimensions.height}
            </span>
          )}
        </div>
      </div>

      {/* Dimension labels */}
      <div
        className="absolute text-xs text-slate-600 pointer-events-none select-none"
        style={{
          left: `${position.left - 25}px`,
          top: `${position.top + 5}px`,
        }}
      >
        <div className="font-semibold">{dimensions.height}</div>
      </div>
      <div
        className="absolute text-xs text-slate-600 pointer-events-none select-none"
        style={{
          left: `${position.left + 5}px`,
          top: `${position.top - 18}px`,
        }}
      >
        <div className="font-semibold">{dimensions.width}</div>
      </div>

      {/* Details panel - bottom right - Hidden for clean UI */}
      <div className="pointer-events-auto hidden fixed bottom-4 right-4 bg-white rounded-lg shadow-xl border border-slate-200 p-3 max-w-xs text-xs">
        <div className="space-y-2">
          <div>
            <span className="font-semibold text-slate-700">Tag: </span>
            <span className="text-slate-600 font-mono">&lt;{tagName}&gt;</span>
          </div>
          {id && (
            <div>
              <span className="font-semibold text-slate-700">ID: </span>
              <span className="text-slate-600 font-mono">{id}</span>
            </div>
          )}
          {className && (
            <div>
              <span className="font-semibold text-slate-700">Classes: </span>
              <span className="text-slate-600 font-mono break-words">{className}</span>
            </div>
          )}
          <div>
            <span className="font-semibold text-slate-700">Size: </span>
            <span className="text-slate-600">
              {dimensions.width} × {dimensions.height} px
            </span>
          </div>
          <Button
            onClick={handleCopySelector}
            variant="ghost"
            size="sm"
            className="w-full gap-2 text-xs h-7"
          >
            {copied ? "✓ Copied" : <Copy size={12} />}
            Copy Selector
          </Button>
        </div>
      </div>
    </div>
  )
}
