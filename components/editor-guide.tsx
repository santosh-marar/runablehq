"use client"

import { useState } from "react"
import { X, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export function EditorGuide() {
  const [isOpen, setIsOpen] = useState(false)

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 z-40 rounded-full bg-blue-500 hover:bg-blue-600 text-white p-3 shadow-lg transition-all hover:shadow-xl"
        title="Open guide"
      >
        <HelpCircle size={20} />
      </button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Visual Component Editor</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-full hover:bg-white/20 p-2 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <section>
            <h3 className="text-lg font-bold text-slate-900 mb-3">How to Use</h3>
            <div className="space-y-3 text-slate-700">
              <div className="flex gap-3">
                <span className="text-2xl font-bold text-blue-600">1.</span>
                <div>
                  <p className="font-semibold">Paste Your Component</p>
                  <p className="text-sm text-slate-600">Paste your React component in the left code panel</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl font-bold text-blue-600">2.</span>
                <div>
                  <p className="font-semibold">Click to Select</p>
                  <p className="text-sm text-slate-600">Click any element in the preview to select it</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl font-bold text-blue-600">3.</span>
                <div>
                  <p className="font-semibold">Edit Properties</p>
                  <p className="text-sm text-slate-600">Change text, colors, sizing, and spacing on the right panel</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl font-bold text-blue-600">4.</span>
                <div>
                  <p className="font-semibold">Save & Export</p>
                  <p className="text-sm text-slate-600">Save to database or export the modified component</p>
                </div>
              </div>
            </div>
          </section>

          <section className="border-t pt-6">
            <h3 className="text-lg font-bold text-slate-900 mb-3">Keyboard Shortcuts</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded">
                <span className="font-mono text-slate-700">ESC</span>
                <span className="text-slate-600">Deselect element</span>
              </div>
              <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded">
                <span className="font-mono text-slate-700">Click Element</span>
                <span className="text-slate-600">Select for editing</span>
              </div>
              <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded">
                <span className="font-mono text-slate-700">Hover</span>
                <span className="text-slate-600">Preview with dashed outline</span>
              </div>
            </div>
          </section>

          <section className="border-t pt-6">
            <h3 className="text-lg font-bold text-slate-900 mb-3">Editable Properties</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <p className="font-semibold text-blue-900">Text</p>
                <p className="text-xs text-blue-700 mt-1">Edit text content</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded p-3">
                <p className="font-semibold text-purple-900">Colors</p>
                <p className="text-xs text-purple-700 mt-1">Text & background</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded p-3">
                <p className="font-semibold text-green-900">Size</p>
                <p className="text-xs text-green-700 mt-1">Font size, padding</p>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded p-3">
                <p className="font-semibold text-orange-900">Weight</p>
                <p className="text-xs text-orange-700 mt-1">Font boldness</p>
              </div>
            </div>
          </section>

          <section className="border-t pt-6">
            <h3 className="text-lg font-bold text-slate-900 mb-3">Tips</h3>
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex gap-2">
                <span>•</span>
                <span>Use the DOM Tree on the right to navigate nested elements</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>All changes are live - edit code or use the inspector</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Save your components to reuse them later</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Export as TSX to use in your project</span>
              </li>
            </ul>
          </section>

          <Button
            onClick={() => setIsOpen(false)}
            className="w-full bg-blue-500 hover:bg-blue-600"
          >
            Got it! Close Guide
          </Button>
        </div>
      </div>
    </div>
  )
}
