"use client"

import React, { useState, useEffect } from "react"
import { EditorProvider, useEditorContext } from "@/context/editor-context"
import { PreviewPanel } from "./preview-panel"
import { LivePropertiesPanel } from "./live-properties-panel"
import { Button } from "@/components/ui/button"
import { Download, Save, Loader2, Plus, Copy, Check } from "lucide-react"
import { downloadCode } from "@/lib/component-utils"
import UserProfile from "./user-profile"
import { EditorGuide } from "./editor-guide"
import { SampleLoader } from "./sample-loader"
import Link from "next/link"
import { Textarea } from "./ui/textarea"
import { Input } from "./ui/input"

function EditorContent({
  preloadComponentId,
}: {
  preloadComponentId?: string | null
}) {
  const { code, setCode, exportCode } = useEditorContext()
  const [componentId, setComponentId] = useState<string | null>(
    preloadComponentId || null
  )
  const [componentName, setComponentName] = useState("My Component")
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [saveMessage, setSaveMessage] = useState("")
  const [copied, setCopied] = useState(false)

  // Load component on mount if preloadComponentId is provided
  useEffect(() => {
    if (preloadComponentId && !code) {
      const loadComponent = async () => {
        setIsLoading(true)
        try {
          const response = await fetch(`/api/component/${preloadComponentId}`)
          const data = await response.json()

          if (response.ok && data.data) {
            setComponentId(preloadComponentId)
            setComponentName(data.data.name)
            setCode(data.data.code)
            setSaveMessage("Component loaded successfully!")
            setTimeout(() => setSaveMessage(""), 3000)
          }
        } catch (error) {
          console.error("Error loading component:", error)
        } finally {
          setIsLoading(false)
        }
      }
      loadComponent()
    }
  }, [preloadComponentId, setCode, code])

  const handleSaveComponent = async () => {
    if (!code.trim()) {
      setSaveMessage("Please add some code first")
      return
    }

    setIsSaving(true)
    try {
      const endpoint = componentId
        ? `/api/component/${componentId}`
        : "/api/component"
      const method = componentId ? "PUT" : "POST"

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: componentName,
          code: exportCode(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setSaveMessage(data.error || "Failed to save component")
        return
      }

      if (data.id && !componentId) {
        setComponentId(data.id)
      }
      setSaveMessage(data.message || "Component saved successfully!")
      setTimeout(() => setSaveMessage(""), 3000)
    } catch (error) {
      setSaveMessage("Error saving component")
      console.error("Save error:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleLoadComponent = async () => {
    const id = prompt("Enter component ID:")
    if (!id) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/component/${id}`)
      const data = await response.json()

      if (!response.ok) {
        setSaveMessage(data.error || "Component not found")
        return
      }

      setComponentId(id)
      setComponentName(data.data.name)
      setCode(data.data.code)
      setSaveMessage("Component loaded successfully!")
      setTimeout(() => setSaveMessage(""), 3000)
    } catch (error) {
      setSaveMessage("Error loading component")
      console.error("Load error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyId = () => {
    if (componentId) {
      navigator.clipboard.writeText(componentId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleExport = () => {
    const exported = exportCode()
    downloadCode("component.tsx", exported)
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 border-b border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-background">
            Visual Component Editor
          </h1>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleExport}
              variant="default"
              size="sm"
              className="flex items-center gap-2 text-xs"
            >
              <Download size={16} />
              Export TSX
            </Button>
            <Link href="/components-list">
              <Button variant="default" size="sm" className="text-xs">
                View All Components
              </Button>
            </Link>
            <UserProfile />
          </div>
        </div>

        {/* Component Control Bar */}
        <div className="flex items-center gap-2 border-t border-slate-100 pt-2">
          <Input
            type="text"
            value={componentName}
            onChange={(e) => setComponentName(e.target.value)}
            placeholder="Component name"
            className="w-80"
          />

          <SampleLoader onLoadSample={(code) => setCode(code)} />

          <Button
            onClick={handleSaveComponent}
            disabled={isSaving}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 text-xs"
          >
            {isSaving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {isSaving ? "Saving..." : "Save"}
          </Button>

          <Button
            onClick={handleLoadComponent}
            disabled={isLoading}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 text-xs"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Plus size={16} />
            )}
            Load
          </Button>

          {componentId && (
            <div className="ml-auto flex items-center gap-2 text-xs">
              <span className="text-slate-600">
                ID: {componentId.slice(0, 8)}...
              </span>
              <Button
                onClick={handleCopyId}
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </Button>
            </div>
          )}

          {saveMessage && (
            <div
              className={`ml-auto text-xs ${saveMessage.includes("Error") || saveMessage.includes("failed") ? "text-red-600" : "text-green-600"}`}
            >
              {saveMessage}
            </div>
          )}
        </div>
      </div>

      {/* Editor Guide */}
      <EditorGuide />

      {/* Main layout: Code | Preview | Properties */}
      <div className="flex flex-1 gap-px overflow-hidden bg-slate-200">
        {/* Left: Code Editor */}
        <div className="w-96 overflow-auto bg-white">
          <div className="flex h-full flex-col">
            <div className="border-b border-slate-200 bg-slate-50 p-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Component Code
              </h2>
            </div>
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none border-none p-4 font-mono text-sm outline-none focus:border-none focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none text-background"
              placeholder={`export default function MyComponent() {
  return (
    <div style={{ padding: '20px' }}>
      <h2>Hello World</h2>
      <p>Edit me</p>
      <button>Click</button>
    </div>
  )
}`}
            />
          </div>
        </div>

        {/* Center: Preview */}
        <PreviewPanel />

        {/* Right: Properties */}
        <div className="flex w-80 flex-col overflow-hidden bg-white">
          <LivePropertiesPanel />
        </div>
      </div>
    </div>
  )
}

export function LiveComponentEditor({
  preloadComponentId,
}: {
  preloadComponentId?: string | null
}) {
  return (
    <EditorProvider>
      <EditorContent preloadComponentId={preloadComponentId} />
    </EditorProvider>
  )
}
