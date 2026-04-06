import { useEditorContext } from "@/context/editor-context"
import { useCallback, useEffect, useState } from "react"
import { VisualInspector } from "./visual-inspector"

export function PreviewPanel() {
  const {
    CompiledComponent,
    selectedEl,
    setSelectedEl,
    styleOverrides,
    isCompiling,
    compileError,
    wrapperRef,
  } = useEditorContext()

  // hooks come early and return first
  useEffect(() => {
    if (!wrapperRef.current) return
    styleOverrides.forEach((overrides, editorId) => {
      const el = wrapperRef.current!.querySelector(
        `[data-editor-id="${editorId}"]`
      ) as HTMLElement | null
      if (el) {
        Object.entries(overrides).forEach(([prop, val]) => {
          ;(el.style as any)[prop] = val
        })
      }
    })
  })

  const handleClick = useCallback(
    (e: MouseEvent) => {
      const wrapper = wrapperRef.current
      if (!wrapper) return
      e.stopPropagation()
      const target = e.target as HTMLElement
      const editorEl = target.closest("[data-editor-id]") as HTMLElement | null
      if (editorEl && wrapper.contains(editorEl)) {
        setSelectedEl(editorEl)
      } else {
        setSelectedEl(null)
      }
    },
    [wrapperRef, setSelectedEl]
  )

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ESC to deselect
      if (e.key === "Escape") {
        setSelectedEl(null)
      }
      // Delete/Backspace to clear selection but keep element
      if ((e.key === "Delete" || e.key === "Backspace") && selectedEl) {
        e.preventDefault()
        setSelectedEl(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [setSelectedEl, selectedEl])

  // Click listener — add CompiledComponent to deps
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    wrapper.addEventListener("click", handleClick as any)
    return () => wrapper.removeEventListener("click", handleClick as any)
  }, [handleClick, CompiledComponent])

  // Hover listeners — add CompiledComponent to deps
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const handleMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest(
        "[data-editor-id]"
      ) as HTMLElement | null
      if (target && target !== selectedEl && wrapper.contains(target)) {
        target.style.outline = "2px dashed rgb(59, 130, 246)"
        target.style.outlineOffset = "-2px"
      }
    }
    const handleMouseOut = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest(
        "[data-editor-id]"
      ) as HTMLElement | null
      if (target && target !== selectedEl) {
        target.style.outline = ""
        target.style.outlineOffset = ""
      }
    }

    wrapper.addEventListener("mouseover", handleMouseOver)
    wrapper.addEventListener("mouseout", handleMouseOut)
    return () => {
      wrapper.removeEventListener("mouseover", handleMouseOver)
      wrapper.removeEventListener("mouseout", handleMouseOut)
    }
  }, [selectedEl, CompiledComponent, wrapperRef])

  useEffect(() => {
    // First clear all elements
    const allEditable = wrapperRef.current?.querySelectorAll("[data-editor-id]")
    if (allEditable) {
      allEditable.forEach((el: any) => {
        if (el !== selectedEl) {
          el.style.outline = ""
          el.style.outlineOffset = ""
          el.style.boxShadow = ""
        }
      })
    }

    // Then apply to selected
    if (selectedEl) {
      selectedEl.style.outline = "3px solid rgb(59, 130, 246)"
      selectedEl.style.outlineOffset = "-3px"
      selectedEl.style.boxShadow = "inset 0 0 0 3px rgba(59, 130, 246, 0.2)"
    }
  }, [selectedEl, wrapperRef])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (wrapperRef.current) {
        const allElements =
          wrapperRef.current.querySelectorAll("[data-editor-id]")
        // console.log(
        //   "[Preview] Wrapper ref set with",
        //   allElements.length,
        //   "editable elements"
        // )
      }
    }, 100)
    return () => clearTimeout(timer)
  }, [CompiledComponent])

  if (compileError) {
    return (
      <div className="flex-1 overflow-auto bg-linear-to-br from-slate-50 to-slate-100 p-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <h3 className="mb-2 font-semibold text-red-900">Compilation Error</h3>
          <pre className="overflow-x-auto text-xs text-red-700">
            {compileError}
          </pre>
        </div>
      </div>
    )
  }

  if (!CompiledComponent) {
    return (
      <div className="flex-1 overflow-auto bg-linear-to-br from-slate-50 to-slate-100 p-8">
        <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-500">
            {isCompiling
              ? "Compiling..."
              : "Paste a React component in the left panel to preview"}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto bg-linear-to-br from-slate-50 to-slate-100 p-8 relative">
      {/* <VisualInspector /> */}


      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div
          ref={wrapperRef}
          className="p-6"
          data-preview-root="true"
          style={{ minHeight: "300px" }}
        >
          <CompiledComponent />
        </div>
      </div>
    </div>
  )
}
