'use client'

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react'
import {
  transformJSX,
  executeComponent,
  injectEditorIds,
  stripEditorIds,
  injectStyleOverrides,
} from '@/lib/babel-transform'

export interface StyleOverride {
  [cssProperty: string]: string
}

interface EditorContextType {
  // Code panel
  code: string
  setCode: (code: string) => void

  // Compiled component
  CompiledComponent: any
  compileError: string | null
  isCompiling: boolean

  // Selection
  selectedEl: HTMLElement | null
  setSelectedEl: (el: HTMLElement | null) => void

  // Style overrides: keyed by data-editor-id (eid-0, eid-1, etc)
  styleOverrides: Map<string, StyleOverride>
  applyStyleOverride: (
    editorId: string,
    property: string,
    value: string
  ) => void

  // Text overrides (don't survive re-render, but exported)
  textOverrides: Map<string, string>
  applyTextOverride: (editorId: string, text: string) => void

  // Preview wrapper ref
  wrapperRef: React.RefObject<HTMLDivElement | null>

  // Export
  exportCode: () => string
}

const EditorContext = createContext<EditorContextType | undefined>(undefined)

export function EditorProvider({ children }: { children: React.ReactNode }) {
  const [code, setCodeState] = useState('')
  const [CompiledComponent, setCompiledComponent] = useState<React.FC | null>(
    null
  )
  const [compileError, setCompileError] = useState<string | null>(null)
  const [isCompiling, setIsCompiling] = useState(false)
  const [selectedEl, setSelectedEl] = useState<HTMLElement | null>(null)
  const [styleOverrides, setStyleOverrides] = useState<
    Map<string, StyleOverride>
  >(new Map())
  const [textOverrides, setTextOverrides] = useState<Map<string, string>>(
    new Map()
  )
  const wrapperRef = useRef<HTMLDivElement>(null)
  const compileTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Compile on code change (debounced 500ms)
  useEffect(() => {
    if (compileTimeoutRef.current) {
      clearTimeout(compileTimeoutRef.current)
    }

    if (!code.trim()) {
      setCompiledComponent(null)
      setCompileError(null)
      setSelectedEl(null)
      setStyleOverrides(new Map())
      return
    }

    compileTimeoutRef.current = setTimeout(async () => {
      setIsCompiling(true)
      setCompileError(null)

      try {
        console.log('[Editor] Starting compilation')
        // 1. Inject editor IDs
        const instrumentedCode = injectEditorIds(code)
        console.log('[Editor] Instrumented code ready')

        // 2. Transform JSX with Babel
        const { code: transformedCode, error: transformError } =
          await transformJSX(instrumentedCode)

        if (transformError || !transformedCode) {
          setCompileError(transformError || 'Unknown compilation error')
          setCompiledComponent(null)
          setSelectedEl(null)
          setIsCompiling(false)
          return
        }

        // 3. Execute and get component
        const component = executeComponent(transformedCode)
        if (!component) {
          setCompileError('Failed to execute component')
          setCompiledComponent(null)
          setSelectedEl(null)
          setIsCompiling(false)
          return
        }

        setCompiledComponent(() => component)
        setSelectedEl(null)
        setStyleOverrides(new Map())
        setTextOverrides(new Map())
      } catch (err) {
        setCompileError(
          err instanceof Error ? err.message : 'Compilation failed'
        )
        setCompiledComponent(null)
        setSelectedEl(null)
      } finally {
        setIsCompiling(false)
      }
    }, 500)

    return () => {
      if (compileTimeoutRef.current) {
        clearTimeout(compileTimeoutRef.current)
      }
    }
  }, [code])

  const setCode = useCallback((newCode: string) => {
    setCodeState(newCode)
    // Note: state updates (selections, overrides) are handled by the useEffect above
  }, [])

  const applyStyleOverride = useCallback(
    (editorId: string, property: string, value: string) => {
      // 1. Mutate the live DOM element immediately (instant feedback)
      if (wrapperRef.current) {
        const el = wrapperRef.current.querySelector(
          `[data-editor-id="${editorId}"]`
        ) as HTMLElement | null
        if (el) {
          ;(el.style as any)[property] = value
        }
      }

      // 2. Update the overrides Map (for persistence across re-renders)
      setStyleOverrides((prev) => {
        const next = new Map(prev)
        const existing = next.get(editorId) ?? {}
        next.set(editorId, { ...existing, [property]: value })
        return next
      })
    },
    []
  )

  const applyTextOverride = useCallback((editorId: string, text: string) => {
    // 1. Mutate the DOM immediately
    if (wrapperRef.current) {
      const el = wrapperRef.current.querySelector(
        `[data-editor-id="${editorId}"]`
      ) as HTMLElement | null
      if (el && el.children.length === 0) {
        el.textContent = text
      }
    }

    // 2. Update the overrides Map
    setTextOverrides((prev) => {
      const next = new Map(prev)
      next.set(editorId, text)
      return next
    })
  }, [])

  const exportCode = useCallback((): string => {
    // 1. Re-instrument the original code with editor IDs
    const instrumentedCode = injectEditorIds(code)

    // 2. Inject all style overrides back into the JSX
    const withStyles = injectStyleOverrides(
      instrumentedCode,
      styleOverrides,
      textOverrides
    )

    // 3. Wrap in export default function if not already
    if (!withStyles.includes('export')) {
      return `export default function Component() {
  return (
    <>
${withStyles
  .split('\n')
  .map((line) => `      ${line}`)
  .join('\n')}
    </>
  );
}`
    }

    return withStyles
  }, [code, styleOverrides, textOverrides])

  return (
    <EditorContext.Provider
      value={{
        code,
        setCode,
        CompiledComponent,
        compileError,
        isCompiling,
        selectedEl,
        setSelectedEl,
        styleOverrides,
        applyStyleOverride,
        textOverrides,
        applyTextOverride,
        wrapperRef,
        exportCode,
      }}
    >
      {children}
    </EditorContext.Provider>
  )
}

export function useEditorContext() {
  const context = useContext(EditorContext)
  if (!context) {
    throw new Error('useEditorContext must be used within EditorProvider')
  }
  return context
}
