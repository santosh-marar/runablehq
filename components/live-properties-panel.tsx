'use client'

import React, { useEffect, useState } from 'react'
import { useEditorContext } from '@/context/editor-context'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface StyleProperty {
  key: string
  label: string
  type: "color" | "text" | "select"
  placeholder?: string
  options?: string[]
}

// Convert rgb(r, g, b) or rgba(r, g, b, a) to hex
function rgbToHex(rgb: string): string {
  const match = rgb.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (!match) return rgb
  const r = parseInt(match[1]).toString(16).padStart(2, '0')
  const g = parseInt(match[2]).toString(16).padStart(2, '0')
  const b = parseInt(match[3]).toString(16).padStart(2, '0')
  return `#${r}${g}${b}`
}

// Convert color name to hex using canvas trick
function colorNameToHex(colorName: string): string {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    ctx.fillStyle = colorName
    ctx.fillRect(0, 0, 1, 1)
    const imageData = ctx.getImageData(0, 0, 1, 1)
    const [r, g, b] = imageData.data
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
  } catch {
    return ''
  }
}

// Normalize color to hex for color picker
function normalizeColorToHex(value: string): string {
  if (!value || value === 'transparent' || value === 'rgba(0, 0, 0, 0)') return ''

  const trimmed = value.trim().toLowerCase()
  if (trimmed === 'transparent' || trimmed === 'rgba(0, 0, 0, 0)') return ''

  if (trimmed.startsWith('#')) return trimmed
  if (trimmed.startsWith('rgb')) return rgbToHex(trimmed)

  // Handle color names like 'white', 'red', etc.
  const hex = colorNameToHex(trimmed)
  return hex
}

const EDITABLE_PROPERTIES: StyleProperty[] = [
  { key: "color", label: "Text Color", type: "color" },
  { key: "backgroundColor", label: "Background Color", type: "color" },
  {
    key: "fontSize",
    label: "Font Size",
    type: "text",
    placeholder: "16px",
  },
  {
    key: "fontWeight",
    label: "Font Weight",
    type: "select",
    options: ["normal", "400", "600", "bold", "700"],
  },
  {
    key: "padding",
    label: "Padding",
    type: "text",
    placeholder: "12px 24px",
  },
  {
    key: "margin",
    label: "Margin",
    type: "text",
    placeholder: "0px",
  },
  {
    key: "textAlign",
    label: "Text Align",
    type: "select",
    options: ["left", "center", "right"],
  },
]

export function LivePropertiesPanel() {
  const {
    selectedEl,
    applyStyleOverride,
    applyTextOverride,
    styleOverrides,
    textOverrides,
  } = useEditorContext()
  const [textContent, setTextContent] = useState('')
  const [, setForceUpdate] = useState(0)  // Force re-render when element changes

  useEffect(() => {
    if (selectedEl) {
      setTextContent(selectedEl.textContent ?? '')
      // Force re-render to update all color values
      setForceUpdate(prev => prev + 1)
    } else {
      setTextContent('')
    }
  }, [selectedEl])

  if (!selectedEl) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500 flex-1">
        <div className="rounded-lg bg-slate-50 p-6 w-full border border-slate-200">
          <p className="text-sm font-medium text-slate-600">No element selected</p>
          <p className="text-xs text-slate-500 mt-2">Click an element in the preview to edit its properties</p>
        </div>
      </div>
    )
  }

  const editorId = selectedEl.getAttribute('data-editor-id') ?? ''
  const overridesForEl = styleOverrides.get(editorId) ?? {}

  const getStyleValue = (prop: string): string => {
    // First check if we have an override (user has changed it)
    if (overridesForEl[prop]) {
      return overridesForEl[prop]
    }

    // Convert camelCase to kebab-case for regex search
    const kebabProp = prop.replace(/([A-Z])/g, '-$1').toLowerCase()

    // Check the style attribute string directly (most reliable for inline styles)
    const styleAttr = selectedEl.getAttribute('style') || ''
    const styleRegex = new RegExp(`${kebabProp}\\s*:\\s*([^;]+)`, 'i')
    const styleMatch = styleAttr.match(styleRegex)

    if (styleMatch) {
      return styleMatch[1].trim()
    }

    // Then check inline style via JavaScript style object
    const inlineStyle = (selectedEl.style as any)[prop]
    if (inlineStyle) {
      return inlineStyle
    }

    // Finally check computed styles (from CSS classes or inheritance)
    const computed = getComputedStyle(selectedEl)[prop as any]
    return computed || ''
  }

  // Get the current actual color value from element
  const getCurrentColor = (prop: string): string => {
    const value = getStyleValue(prop)

    // Filter out empty, transparent, or no-color values
    if (!value || value === 'transparent' || value === 'rgba(0, 0, 0, 0)' || value === 'transparent none') return ''
    return value.trim()
  }

  // Get color for color picker (must be hex)
  const getColorForPicker = (prop: string): string => {
    const value = getStyleValue(prop)

    // Filter out empty, transparent, or no-color values
    if (!value || value === 'transparent' || value === 'rgba(0, 0, 0, 0)' || value === 'transparent none') return ''

    const hex = normalizeColorToHex(value)
    return hex || ''
  }

  const handleStyleChange = (prop: string, value: string) => {
    applyStyleOverride(editorId, prop, value)
  }

  const handleTextChange = (value: string) => {
    setTextContent(value)
    if (selectedEl.children.length === 0) {
      applyTextOverride(editorId, value)
    }
  }

  return (
    <div className="flex flex-col overflow-hidden border-l border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            &lt;{selectedEl.tagName.toLowerCase()}&gt;
          </h3>
          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded font-mono">
            {editorId}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* Text Content Section */}
        {selectedEl.children.length === 0 && (
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <Label className="mb-2 block text-xs font-bold text-slate-800 uppercase tracking-wide">
              Text Content
            </Label>
            <Input
              value={textContent}
              onChange={(e) => handleTextChange(e.target.value)}
              className="h-9 text-sm"
              placeholder="Edit text content..."
            />
          </div>
        )}

        {/* Appearance Section */}
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3 px-1">
            Appearance
          </h4>
          <div className="space-y-3 pl-1">
            {EDITABLE_PROPERTIES.slice(0, 2).map((prop) => (
              <div key={prop.key}>
                <Label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {prop.label}
                </Label>

                {prop.type === "color" && (
                  <div className="flex gap-2 items-stretch">
                    <input
                      type="color"
                      value={getColorForPicker(prop.key)}
                      onChange={(e) => handleStyleChange(prop.key, e.target.value)}
                      className="h-9 w-14 cursor-pointer rounded border border-slate-300 hover:border-slate-400"
                      title={getCurrentColor(prop.key) || "Click to set color"}
                    />
                    <Input
                      value={getCurrentColor(prop.key)}
                      onChange={(e) => handleStyleChange(prop.key, e.target.value)}
                      className="h-9 flex-1 text-xs"
                      placeholder="e.g., #3b82f6"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Typography Section */}
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3 px-1">
            Typography
          </h4>
          <div className="space-y-3 pl-1">
            {EDITABLE_PROPERTIES.slice(2, 4).map((prop) => (
              <div key={prop.key}>
                <Label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {prop.label}
                </Label>

                {prop.type === "text" && (
                  <Input
                    value={getStyleValue(prop.key) || ""}
                    onChange={(e) => handleStyleChange(prop.key, e.target.value)}
                    className="h-9 text-xs"
                    placeholder={prop.placeholder}
                  />
                )}

                {prop.type === "select" && (
                  <select
                    value={getStyleValue(prop.key) || "normal"}
                    onChange={(e) => handleStyleChange(prop.key, e.target.value)}
                    className="h-9 w-full rounded border border-slate-300 px-2 text-xs hover:border-slate-400"
                  >
                    {prop.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Spacing Section */}
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3 px-1">
            Spacing
          </h4>
          <div className="space-y-3 pl-1">
            {EDITABLE_PROPERTIES.slice(4, 6).map((prop) => (
              <div key={prop.key}>
                <Label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {prop.label}
                </Label>
                <Input
                  value={getStyleValue(prop.key) || ""}
                  onChange={(e) => handleStyleChange(prop.key, e.target.value)}
                  className="h-9 text-xs"
                  placeholder={prop.placeholder}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Layout Section */}
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3 px-1">
            Layout
          </h4>
          <div className="space-y-3 pl-1">
            {EDITABLE_PROPERTIES.slice(6).map((prop) => (
              <div key={prop.key}>
                <Label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {prop.label}
                </Label>
                <select
                  value={getStyleValue(prop.key) || "left"}
                  onChange={(e) => handleStyleChange(prop.key, e.target.value)}
                  className="h-9 w-full rounded border border-slate-300 px-2 text-xs hover:border-slate-400"
                >
                  {prop.options?.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
