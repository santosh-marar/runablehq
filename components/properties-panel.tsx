"use client"

import React from "react"
import { useComponentContext } from "@/context/component-context"
import { findElementInTree } from "@/lib/component-utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function PropertiesPanel() {
  const { state, updateStyle, updateText } = useComponentContext()

  if (!state.selectedId) {
    return (
      <div className="p-6 text-center text-slate-500">
        <p className="text-sm">Select an element to edit its properties</p>
      </div>
    )
  }

  const selected = findElementInTree(state.root, state.selectedId)
  if (!selected) return null

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (state.selectedId) {
      updateText(state.selectedId, e.target.value)
    }
  }

  const handleStyleChange = (key: string, value: string) => {
    if (state.selectedId) {
      updateStyle(state.selectedId, { [key]: value })
    }
  }

  return (
    <div className="max-h-[calc(100vh-200px)] overflow-y-auto p-4">
      <h3 className="mb-4 text-sm font-semibold text-slate-900">
        Properties: &lt;{selected.type}&gt;
      </h3>

      {/* Text Content */}
      {selected.text && (
        <div className="mb-4">
          <Label className="mb-2 block text-xs font-semibold text-slate-700">
            Text Content
          </Label>
          <Input
            value={selected.text}
            onChange={handleTextChange}
            className="h-8 text-sm"
            placeholder="Element text"
          />
        </div>
      )}

      {/* Background Color */}
      <div className="mb-4">
        <Label className="mb-2 block text-xs font-semibold text-slate-700">
          Background Color
        </Label>
        <div className="flex gap-2">
          <input
            type="color"
            value={selected.style.backgroundColor || "#ffffff"}
            onChange={(e) =>
              handleStyleChange("backgroundColor", e.target.value)
            }
            className="h-8 w-12 cursor-pointer rounded border border-slate-300"
          />
          <Input
            value={selected.style.backgroundColor || ""}
            onChange={(e) =>
              handleStyleChange("backgroundColor", e.target.value)
            }
            className="h-8 flex-1 text-xs"
            placeholder="#ffffff"
          />
        </div>
      </div>

      {/* Text Color */}
      <div className="mb-4">
        <Label className="mb-2 block text-xs font-semibold text-slate-700">
          Text Color
        </Label>
        <div className="flex gap-2">
          <input
            type="color"
            value={selected.style.color || "#000000"}
            onChange={(e) => handleStyleChange("color", e.target.value)}
            className="h-8 w-12 cursor-pointer rounded border border-slate-300"
          />
          <Input
            value={selected.style.color || ""}
            onChange={(e) => handleStyleChange("color", e.target.value)}
            className="h-8 flex-1 text-xs"
            placeholder="#000000"
          />
        </div>
      </div>

      {/* Font Size */}
      <div className="mb-4">
        <Label className="mb-2 block text-xs font-semibold text-slate-700">
          Font Size
        </Label>
        <Input
          value={selected.style.fontSize || "16px"}
          onChange={(e) => handleStyleChange("fontSize", e.target.value)}
          className="h-8 text-xs"
          placeholder="16px"
        />
      </div>

      {/* Font Weight */}
      <div className="mb-4">
        <Label className="mb-2 block text-xs font-semibold text-slate-700">
          Font Weight
        </Label>
        <select
          value={selected.style.fontWeight || "normal"}
          onChange={(e) => handleStyleChange("fontWeight", e.target.value)}
          className="h-8 w-full rounded border border-slate-300 px-2 text-xs"
        >
          <option value="normal">Normal</option>
          <option value="600">Semi-bold</option>
          <option value="bold">Bold</option>
        </select>
      </div>

      {/* Padding */}
      <div className="mb-4">
        <Label className="mb-2 block text-xs font-semibold text-slate-700">
          Padding
        </Label>
        <Input
          value={selected.style.padding || "0px"}
          onChange={(e) => handleStyleChange("padding", e.target.value)}
          className="h-8 text-xs"
          placeholder="12px 24px"
        />
      </div>

      {/* Margin */}
      <div className="mb-4">
        <Label className="mb-2 block text-xs font-semibold text-slate-700">
          Margin
        </Label>
        <Input
          value={selected.style.margin || "0px"}
          onChange={(e) => handleStyleChange("margin", e.target.value)}
          className="h-8 text-xs"
          placeholder="0px 0px 16px"
        />
      </div>

      {/* Text Align */}
      <div className="mb-4">
        <Label className="mb-2 block text-xs font-semibold text-slate-700">
          Text Align
        </Label>
        <select
          value={(selected.style.textAlign as string) || "left"}
          onChange={(e) => handleStyleChange("textAlign", e.target.value)}
          className="h-8 w-full rounded border border-slate-300 px-2 text-xs"
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </div>
    </div>
  )
}
