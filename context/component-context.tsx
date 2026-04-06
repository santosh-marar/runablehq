'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { ComponentElement, ComponentState, ComponentStyle } from '@/types/components';

const defaultRoot: ComponentElement = {
  id: 'root',
  type: 'container',
  style: {
    backgroundColor: '#ffffff',
    padding: '24px',
  },
  children: [
    {
      id: '1',
      type: 'heading',
      text: 'Welcome to Component Editor',
      style: {
        fontSize: '32px',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: '#000000',
      },
      children: [],
    },
    {
      id: '2',
      type: 'paragraph',
      text: 'Click on any element to select it. Edit its properties in the right panel.',
      style: {
        fontSize: '16px',
        color: '#666666',
        marginBottom: '24px',
      },
      children: [],
    },
    {
      id: '3',
      type: 'button',
      text: 'Sample Button',
      style: {
        backgroundColor: '#000000',
        color: '#ffffff',
        padding: '12px 24px',
        fontSize: '16px',
        fontWeight: '600',
      },
      children: [],
    },
  ],
};

interface ComponentContextType {
  state: ComponentState;
  updateStyle: (elementId: string, style: Partial<ComponentStyle>) => void;
  selectElement: (elementId: string) => void;
  hoverElement: (elementId: string | null) => void;
  updateText: (elementId: string, text: string) => void;
  addElement: (parentId: string, element: ComponentElement) => void;
  deleteElement: (elementId: string) => void;
  exportJSON: () => string;
  importJSON: (json: string) => void;
  importComponent: (component: ComponentElement) => void;
  reset: () => void;
}

const ComponentContext = createContext<ComponentContextType | undefined>(undefined);

export function ComponentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ComponentState>({
    root: defaultRoot,
    selectedId: null,
    hoveredId: null,
  });

  const updateStyle = useCallback((elementId: string, style: Partial<ComponentStyle>) => {
    setState((prev) => {
      const newRoot = JSON.parse(JSON.stringify(prev.root));
      updateElementInTree(newRoot, elementId, (el) => {
        el.style = { ...el.style, ...style };
      });
      return { ...prev, root: newRoot };
    });
  }, []);

  const updateText = useCallback((elementId: string, text: string) => {
    setState((prev) => {
      const newRoot = JSON.parse(JSON.stringify(prev.root));
      updateElementInTree(newRoot, elementId, (el) => {
        el.text = text;
      });
      return { ...prev, root: newRoot };
    });
  }, []);

  const addElement = useCallback((parentId: string, element: ComponentElement) => {
    setState((prev) => {
      const newRoot = JSON.parse(JSON.stringify(prev.root));
      updateElementInTree(newRoot, parentId, (el) => {
        el.children.push(element);
      });
      return { ...prev, root: newRoot };
    });
  }, []);

  const deleteElement = useCallback((elementId: string) => {
    if (elementId === 'root') return;
    setState((prev) => {
      const newRoot = JSON.parse(JSON.stringify(prev.root));
      deleteElementInTree(newRoot, elementId);
      return { ...prev, root: newRoot, selectedId: null };
    });
  }, []);

  const selectElement = useCallback((elementId: string) => {
    setState((prev) => ({ ...prev, selectedId: elementId }));
  }, []);

  const hoverElement = useCallback((elementId: string | null) => {
    setState((prev) => ({ ...prev, hoveredId: elementId }));
  }, []);

  const exportJSON = useCallback(() => {
    return JSON.stringify(state.root, null, 2);
  }, [state.root]);

  const importJSON = useCallback((json: string) => {
    try {
      const imported = JSON.parse(json);
      setState((prev) => ({ ...prev, root: imported, selectedId: null }));
    } catch (e) {
      console.error('Failed to import JSON', e);
    }
  }, []);

  const importComponent = useCallback((component: ComponentElement) => {
    setState({
      root: component,
      selectedId: null,
      hoveredId: null,
    });
  }, []);

  const reset = useCallback(() => {
    setState({
      root: JSON.parse(JSON.stringify(defaultRoot)),
      selectedId: null,
      hoveredId: null,
    });
  }, []);

  return (
    <ComponentContext.Provider
      value={{
        state,
        updateStyle,
        selectElement,
        hoverElement,
        updateText,
        addElement,
        deleteElement,
        exportJSON,
        importJSON,
        importComponent,
        reset,
      }}
    >
      {children}
    </ComponentContext.Provider>
  );
}

export function useComponentContext() {
  const context = useContext(ComponentContext);
  if (!context) {
    throw new Error('useComponentContext must be used within ComponentProvider');
  }
  return context;
}

function updateElementInTree(
  element: ComponentElement,
  targetId: string,
  callback: (el: ComponentElement) => void
): boolean {
  if (element.id === targetId) {
    callback(element);
    return true;
  }
  for (const child of element.children) {
    if (updateElementInTree(child, targetId, callback)) {
      return true;
    }
  }
  return false;
}

function deleteElementInTree(element: ComponentElement, targetId: string): boolean {
  element.children = element.children.filter((child) => {
    if (child.id === targetId) {
      return false;
    }
    deleteElementInTree(child, targetId);
    return true;
  });
  return true;
}
