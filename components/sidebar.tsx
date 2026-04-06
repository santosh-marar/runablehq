"use client"

import React from "react"
import { PropertiesPanel } from "./properties-panel"

export function Sidebar() {
  return (
    <div className="flex w-80 flex-col overflow-hidden border-l border-slate-200 bg-white">
      <PropertiesPanel />
    </div>
  )
}
