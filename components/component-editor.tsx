"use client"

import React, { useState } from "react"
import { ComponentProvider } from "@/context/component-context"
import { Toolbar } from "./toolbar"
import { Canvas } from "./canvas"
import { Sidebar } from "./sidebar"
import { CodeImportDialog } from "./code-import-dialog"

export function ComponentEditor() {
  const [isCodeImportOpen, setIsCodeImportOpen] = useState(false)

  return (
    <ComponentProvider>
      <div className="flex h-screen flex-col bg-slate-50">
        <Toolbar onOpenCodeImport={() => setIsCodeImportOpen(true)} />
        <div className="flex flex-1 overflow-hidden">
          <Canvas />
          <Sidebar />
        </div>
      </div>
      <CodeImportDialog
        isOpen={isCodeImportOpen}
        onClose={() => setIsCodeImportOpen(false)}
      />
    </ComponentProvider>
  )
}
