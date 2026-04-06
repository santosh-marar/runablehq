import { ComponentElement } from "@/types/components"

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

export function findElementInTree(
  element: ComponentElement,
  id: string
): ComponentElement | null {
  if (element.id === id) {
    return element
  }
  for (const child of element.children) {
    const found = findElementInTree(child, id)
    if (found) {
      return found
    }
  }
  return null
}

export function getElementPath(
  root: ComponentElement,
  targetId: string
): ComponentElement[] {
  const path: ComponentElement[] = []

  function traverse(element: ComponentElement): boolean {
    path.push(element)
    if (element.id === targetId) {
      return true
    }
    for (const child of element.children) {
      if (traverse(child)) {
        return true
      }
    }
    path.pop()
    return false
  }

  traverse(root)
  return path
}

export function getBoundingBoxStyle(element: ComponentElement) {
  const { padding = "0", margin = "0" } = element.style
  return {
    padding,
    margin,
  }
}

export function stylesToString(
  styles: Record<string, string | undefined>
): string {
  return Object.entries(styles)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value};`)
    .join(" ")
}

export function cssPropertyToLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .toLowerCase()
    .trim()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

export function downloadJSON(filename: string, data: string) {
  const element = document.createElement("a")
  element.setAttribute(
    "href",
    "data:application/json;charset=utf-8," + encodeURIComponent(data)
  )
  element.setAttribute("download", filename)
  element.style.display = "none"
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

export function downloadCode(filename: string, data: string) {
  const element = document.createElement("a")
  element.setAttribute(
    "href",
    "data:text/plain;charset=utf-8," + encodeURIComponent(data)
  )
  element.setAttribute("download", filename)
  element.style.display = "none"
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

export function componentToTSX(element: ComponentElement, indent = 0): string {
  const spaces = " ".repeat(indent)
  const nextSpaces = " ".repeat(indent + 2)

  const styleString = Object.entries(element.style)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: '${value}'`)
    .join(", ")

  const childrenCode = element.children
    .map((child) => componentToTSX(child, indent + 2))
    .join("\n")

  const tag = getTagName(element.type)
  const styleProps = styleString ? ` style={{ ${styleString} }}` : ""

  if (element.children.length === 0 && element.text) {
    return `${spaces}<${tag}${styleProps}>${element.text}</${tag}>`
  }

  if (element.children.length === 0) {
    return `${spaces}<${tag}${styleProps} />`
  }

  return `${spaces}<${tag}${styleProps}>
${childrenCode}
${spaces}</${tag}>`
}

function getTagName(type: string): string {
  const tagMap: Record<string, string> = {
    div: "div",
    button: "button",
    heading: "h2",
    paragraph: "p",
    input: "input",
    container: "div",
  }
  return tagMap[type] || "div"
}
