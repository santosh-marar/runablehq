"use client"

import React, { useRef, useEffect } from "react"
import { useComponentContext } from "@/context/component-context"
import { ComponentElement } from "@/types/components"
import { findElementInTree } from "@/lib/component-utils"

export function Canvas() {
  const { state, selectElement, hoverElement } = useComponentContext()
  const canvasRef = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={canvasRef}
      className="flex-1 overflow-auto border-r border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100"
    >
      <div className="p-8">
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <RenderComponent
            element={state.root}
            isSelected={state.selectedId === state.root.id}
            isHovered={state.hoveredId === state.root.id}
            onSelect={selectElement}
            onHover={hoverElement}
          />
        </div>
      </div>
    </div>
  )
}

interface RenderComponentProps {
  element: ComponentElement
  isSelected: boolean
  isHovered: boolean
  onSelect: (id: string) => void
  onHover: (id: string | null) => void
}

function RenderComponent({
  element,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: RenderComponentProps) {
  const { state } = useComponentContext()

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect(element.id)
  }

  const handleMouseEnter = () => {
    onHover(element.id)
  }

  const handleMouseLeave = () => {
    onHover(null)
  }

  const baseStyle = {
    ...element.style,
    position: "relative" as const,
  }

  const borderStyle = isSelected
    ? "2px solid rgb(59, 130, 246)"
    : isHovered
      ? "2px dashed rgb(59, 130, 246)"
      : "none"

  const wrapperStyle = {
    ...baseStyle,
    border: borderStyle,
    outline: isSelected ? "2px solid rgb(59, 130, 246)" : "none",
    outlineOffset: "-2px",
    cursor: "pointer",
    transition: "all 0.2s",
  }

  const getComponent = () => {
    switch (element.type) {
      case "button":
        return (
          <button
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={wrapperStyle}
            className="transition-opacity hover:opacity-80"
          >
            {element.text}
          </button>
        )
      case "heading":
        return (
          <h2
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={wrapperStyle}
          >
            {element.text}
          </h2>
        )
      case "paragraph":
        return (
          <p
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={wrapperStyle}
          >
            {element.text}
          </p>
        )
      case "input":
        return (
          <input
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={wrapperStyle}
            type="text"
            placeholder="Input field"
          />
        )
      case "div":
      case "container":
      default:
        return (
          <div
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={wrapperStyle}
          >
            {element.children.length === 0 && element.text && (
              <span>{element.text}</span>
            )}
            {element.children.map((child) => (
              <RenderComponent
                key={child.id}
                element={child}
                isSelected={state.selectedId === child.id}
                isHovered={state.hoveredId === child.id}
                onSelect={onSelect}
                onHover={onHover}
              />
            ))}
          </div>
        )
    }
  }

  return getComponent()
}
