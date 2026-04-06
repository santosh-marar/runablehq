'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

let babelInstance: any | null = null

async function getBabel() {
  if (!babelInstance) {
    babelInstance = await import('@babel/standalone')
  }
  return babelInstance
}

export interface TransformResult {
  code: string | null
  error: string | null
}

export async function transformJSX(source: string): Promise<TransformResult> {
  try {
    const Babel = await getBabel()

    const result = Babel.transform(source, {
      presets: ['react'],
      plugins: [],
      filename: 'component.tsx',
    })

    if (!result.code) {
      return { code: null, error: 'Babel produced empty output' }
    }

    return { code: result.code, error: null }
  } catch (err) {
    return {
      code: null,
      error: err instanceof Error ? err.message : String(err),
    }
  }
}

export function executeComponent(
  transformedCode: string
): any {
  try {
    // Strip "export default" — new Function cannot have module syntax
    let code = transformedCode
      .replace(/export\s+default\s+function\s+(\w+)/, 'var __component__ = function $1')
      .replace(/export\s+default\s+const\s+(\w+)/, 'var __component__ = const $1')
      .replace(/export\s+default\s+(\w+)\s*;?/, 'var __component__ = $1;')
      .replace(/export\s+default\s+/, 'var __component__ = ')

    // Wrap in a function that returns the component
    // React hooks are injected as parameters
    // We use 'any' type here because we're getting React from the global scope
    const factory = new Function(
      'React',
      'useState',
      'useEffect',
      'useCallback',
      'useRef',
      'useMemo',
      'useReducer',
      'useContext',
      'useLayoutEffect',
      'Button',
      'Input',
      `${code}; return __component__;`
    )

    const Component = factory(
      React,
      React.useState,
      React.useEffect,
      React.useCallback,
      React.useRef,
      React.useMemo,
      React.useReducer,
      React.useContext,
      React.useLayoutEffect,
      Button,
      Input
    )

    if (typeof Component !== 'function') {
      return null
    }

    return Component
  } catch (err) {
    console.error('[executeComponent]', err)
    return null
  }
}

export function injectEditorIds(jsxSource: string): string {
  let counter = 0
  // Match JSX opening tags: <TagName or <tagname, not </closing> or <> fragments
  const result = jsxSource.replace(
    /(<[A-Za-z][A-Za-z0-9.]*)([\s>\/])/g,
    (match, tagOpen, after) => {
      const id = `eid-${counter++}`
      return `${tagOpen} data-editor-id="${id}"${after}`
    }
  )
  console.log('[injectEditorIds] Injected', counter, 'IDs')
  console.log('[injectEditorIds] First 500 chars:', result.substring(0, 500))
  return result
}

export function stripEditorIds(code: string): string {
  return code.replace(/\s+data-editor-id="[^"]*"/g, '')
}

export function injectStyleOverrides(
  jsxSource: string,
  overrides: Map<string, Record<string, string>>,
  textOverrides: Map<string, string>
): string {
  let output = jsxSource
  let idCounter = 0

  // First pass: inject style overrides
  const tagPattern = /(<[A-Za-z][A-Za-z0-9.]*)([\s>][^>]*?)\s+data-editor-id="eid-(\d+)"([^>]*?>)/g

  output = output.replace(
    tagPattern,
    (match, tagOpen, before, idNum, after) => {
      const editorId = `eid-${idNum}`
      const overridesForEl = overrides.get(editorId)

      if (!overridesForEl || Object.keys(overridesForEl).length === 0) {
        return match.replace(` data-editor-id="${editorId}"`, '')
      }

      const styleEntries = Object.entries(overridesForEl)
        .map(([k, v]) => `${k}: '${v}'`)
        .join(', ')

      // Check if style prop already exists
      const existingStyleMatch = before.match(/style=\{\{([^}]*)\}\}/)
      if (existingStyleMatch) {
        // Merge: overrides win
        const merged = before.replace(
          /style=\{\{([^}]*)\}\}/,
          `style={{ $1, ${styleEntries} }}`
        )
        return `${tagOpen}${merged}${after}`.replace(
          ` data-editor-id="${editorId}"`,
          ''
        )
      } else {
        // Insert new style prop
        return `${tagOpen}${before.replace(
          /\s+$/,
          ''
        )} style={{ ${styleEntries} }}${after}`.replace(
          ` data-editor-id="${editorId}"`,
          ''
        )
      }
    }
  )

  // Strip remaining data-editor-id attrs
  output = stripEditorIds(output)

  return output
}
