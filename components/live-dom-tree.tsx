'use client'

import React, { useEffect, useState } from 'react'
import { useEditorContext } from '@/context/editor-context'
import { ChevronDown, ChevronRight } from 'lucide-react'

interface DOMNode {
  editorId: string
  tagName: string
  text?: string
  children: DOMNode[]
}

export function LiveDOMTree() {
  const { wrapperRef, selectedEl, setSelectedEl, CompiledComponent } = useEditorContext()
  const [tree, setTree] = useState<DOMNode | null>(null)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  // Walk the real DOM and build a tree
  useEffect(() => {
    if (!wrapperRef.current) return

    const buildTree = (el: Element): DOMNode | null => {
      const editorId = el.getAttribute('data-editor-id')
      if (!editorId) return null

      const tagName = el.tagName.toLowerCase()
      const children: DOMNode[] = []

      for (let i = 0; i < el.children.length; i++) {
        const child = el.children[i]
        const childNode = buildTree(child)
        if (childNode) {
          children.push(childNode)
        }
      }

      // Only get text if no children (leaf node)
      let text: string | undefined
      if (children.length === 0 && el.textContent) {
        text = el.textContent.substring(0, 50)
      }

      return { editorId, tagName, text, children }
    }

    const root = buildTree(wrapperRef.current)
    if (root) {
      setTree(root)
      setExpandedIds(new Set([root.editorId]))
    }
  }, [wrapperRef, CompiledComponent])

  const toggleExpanded = (editorId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(editorId)) {
        next.delete(editorId)
      } else {
        next.add(editorId)
      }
      return next
    })
  }

  const handleSelectNode = (editorId: string) => {
    if (wrapperRef.current) {
      const el = wrapperRef.current.querySelector(
        `[data-editor-id="${editorId}"]`
      ) as HTMLElement | null
      if (el) {
        setSelectedEl(el)
      }
    }
  }

  return (
    <div className="flex flex-col border-b border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-3">
        <h3 className="text-xs font-semibold text-slate-900">DOM Tree</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-2 text-xs space-y-0">
        {tree ? (
          <TreeNode
            node={tree}
            selectedEditorId={selectedEl?.getAttribute('data-editor-id') ?? null}
            expandedIds={expandedIds}
            onToggleExpand={toggleExpanded}
            onSelect={handleSelectNode}
          />
        ) : (
          <div className="p-2 text-slate-400">No elements</div>
        )}
      </div>
    </div>
  )
}

interface TreeNodeProps {
  node: DOMNode
  selectedEditorId: string | null
  expandedIds: Set<string>
  onToggleExpand: (id: string) => void
  onSelect: (id: string) => void
}

function TreeNode({
  node,
  selectedEditorId,
  expandedIds,
  onToggleExpand,
  onSelect,
}: TreeNodeProps) {
  const hasChildren = node.children.length > 0
  const label = `<${node.tagName}${node.text ? ` "${node.text}"` : ''}>`
  const isSelected = selectedEditorId === node.editorId
  const isExpanded = expandedIds.has(node.editorId)

  return (
    <div>
      <div
        className={`flex cursor-pointer items-center gap-1 rounded px-2 py-1 transition-colors hover:bg-slate-100 ${
          isSelected ? 'bg-blue-100 text-blue-900' : 'text-slate-700'
        }`}
        onClick={() => onSelect(node.editorId)}
      >
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onToggleExpand(node.editorId)
            }}
            className="rounded p-0 hover:bg-slate-200"
          >
            {isExpanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        ) : (
          <div className="w-3.5" />
        )}

        <span className="flex-1 truncate font-mono">{label}</span>
      </div>

      {hasChildren && isExpanded && (
        <div className="ml-2 border-l border-slate-200">
          {node.children.map((child) => (
            <TreeNode
              key={child.editorId}
              node={child}
              selectedEditorId={selectedEditorId}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  )
}
