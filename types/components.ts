export interface ComponentStyle {
  backgroundColor?: string
  color?: string
  padding?: string
  margin?: string
  fontSize?: string
  fontWeight?: string
  textAlign?: "left" | "center" | "right"
  [key: string]: string | undefined
}

export interface ComponentElement {
  id: string
  type: "div" | "button" | "heading" | "paragraph" | "input" | "container"
  text?: string
  style: ComponentStyle
  children: ComponentElement[]
  parentId?: string
}

export interface ComponentState {
  root: ComponentElement
  selectedId: string | null
  hoveredId: string | null
}
