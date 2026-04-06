import { ComponentElement } from "@/types/components"

interface ParsedJSX {
  type: string
  props: Record<string, any>
  children: ParsedJSX[]
  text?: string
}

export function parseJSXString(code: string): ParsedJSX | null {
  try {
    // Remove JSX fragments and wrapping function
    let cleanCode = code
      .replace(/export\s+default\s+function\s+\w+\s*\(\)\s*{/, "")
      .replace(/return\s*\(/, "")
      .replace(/\);\s*}/, "")
      .trim()

    // Remove outer parens
    if (cleanCode.startsWith("(") && cleanCode.endsWith(")")) {
      cleanCode = cleanCode.slice(1, -1).trim()
    }

    // Remove React.Fragment or <>...</>
    cleanCode = cleanCode
      .replace(/<>\s*/g, "")
      .replace(/\s*<\/>/g, "")
      .trim()

    return parseJSXElement(cleanCode)
  } catch (e) {
    console.error("Failed to parse JSX:", e)
    return null
  }
}

function parseJSXElement(jsx: string): ParsedJSX {
  jsx = jsx.trim()

  // Find opening tag
  const tagMatch = jsx.match(
    /^<(\w+|\w+\.\w+)(\s+[^>]*)?(\s*\/?)>/
  )
  if (!tagMatch) {
    // It might be text content
    return {
      type: "text",
      props: {},
      children: [],
      text: jsx,
    }
  }

  const tagName = tagMatch[1]
  const propsString = tagMatch[2] || ""
  const isSelfClosing = tagMatch[3] === " /"

  // Parse props
  const props = parseProps(propsString)

  if (isSelfClosing) {
    return {
      type: tagName,
      props,
      children: [],
    }
  }

  // Find closing tag
  const openingTagEnd = tagMatch[0].length
  const closingTagRegex = new RegExp(`</${tagName}>$`)
  const closingTagMatch = jsx.match(closingTagRegex)

  if (!closingTagMatch) {
    return {
      type: tagName,
      props,
      children: [],
    }
  }

  const innerContent = jsx.substring(
    openingTagEnd,
    jsx.length - closingTagMatch[0].length
  )

  // Parse children
  const children = parseChildren(innerContent)

  return {
    type: tagName,
    props,
    children,
  }
}

function parseProps(propsString: string): Record<string, any> {
  const props: Record<string, any> = {}

  // Simple regex to match props like key="value" or style={{...}}
  const propRegex = /(\w+)=(?:"([^"]*)"|{([^}]*)})/g
  let match

  while ((match = propRegex.exec(propsString)) !== null) {
    const propName = match[1]
    const stringValue = match[2]
    const objectValue = match[3]

    if (stringValue !== undefined) {
      props[propName] = stringValue
    } else if (objectValue !== undefined) {
      // Parse object
      try {
        props[propName] = parseStyleObject(objectValue)
      } catch {
        props[propName] = objectValue
      }
    }
  }

  return props
}

function parseStyleObject(styleString: string): Record<string, string> {
  const styles: Record<string, string> = {}

  // Match CSS properties like backgroundColor: '#fff' or color: 'red'
  const styleRegex = /(\w+)\s*:\s*['"]?([^,}]+)['"]?/g
  let match

  while ((match = styleRegex.exec(styleString)) !== null) {
    const key = match[1].trim()
    const value = match[2].trim().replace(/['"`]/g, "")
    styles[key] = value
  }

  return styles
}

function parseChildren(content: string): ParsedJSX[] {
  const children: ParsedJSX[] = []
  let buffer = ""
  let tagDepth = 0
  let inTag = false

  for (let i = 0; i < content.length; i++) {
    const char = content[i]
    const nextChar = content[i + 1]

    if (char === "<" && nextChar !== "/") {
      // Save text before tag
      if (buffer.trim()) {
        children.push({
          type: "text",
          props: {},
          children: [],
          text: buffer.trim(),
        })
        buffer = ""
      }
      inTag = true
      tagDepth = 1
    }

    buffer += char

    if (inTag) {
      if (char === "<") {
        tagDepth++
      } else if (char === ">") {
        tagDepth--
        if (tagDepth === 0) {
          inTag = false
          // Try to parse complete tag
          try {
            const parsed = parseJSXElement(buffer)
            children.push(parsed)
          } catch (e) {
            // If parsing fails, treat as text
            if (buffer.trim()) {
              children.push({
                type: "text",
                props: {},
                children: [],
                text: buffer.trim(),
              })
            }
          }
          buffer = ""
        }
      }
    }
  }

  // Handle remaining text
  if (buffer.trim()) {
    children.push({
      type: "text",
      props: {},
      children: [],
      text: buffer.trim(),
    })
  }

  return children
}

export function parsedJSXToComponentElement(
  parsed: ParsedJSX,
  id: string = "root"
): ComponentElement {
  const type = mapHTMLTagToComponentType(parsed.type)

  const style = parsed.props.style || {}
  const text =
    parsed.text ||
    parsed.props.children ||
    (parsed.children.length === 1 &&
    parsed.children[0].type === "text"
      ? parsed.children[0].text
      : undefined)

  const children: ComponentElement[] = []

  // Process children
  for (let i = 0; i < parsed.children.length; i++) {
    const child = parsed.children[i]
    if (child.type !== "text" || (child.text && child.text.trim())) {
      children.push(
        parsedJSXToComponentElement(child, `${id}-${i}`)
      )
    }
  }

  return {
    id,
    type,
    text,
    style,
    children,
  }
}

function mapHTMLTagToComponentType(
  tag: string
): "div" | "button" | "heading" | "paragraph" | "input" | "container" {
  const tagMap: Record<string, any> = {
    div: "div",
    button: "button",
    h1: "heading",
    h2: "heading",
    h3: "heading",
    h4: "heading",
    h5: "heading",
    h6: "heading",
    p: "paragraph",
    input: "input",
    span: "div",
    section: "container",
    article: "container",
    main: "container",
  }
  return tagMap[tag] || "div"
}
