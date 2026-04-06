"use client"
import { Suspense } from "react"
import { LiveComponentEditor } from "@/components/live-component-editor"
import { useSearchParams } from "next/navigation"

function HomeContent() {
  const searchParams = useSearchParams()
  const componentId = searchParams.get("id")
  return <LiveComponentEditor preloadComponentId={componentId} />
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  )
}
