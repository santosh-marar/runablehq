"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SAMPLES } from "./sample-components"

interface SampleLoaderProps {
  onLoadSample: (code: string) => void
}

export function SampleLoader({ onLoadSample }: SampleLoaderProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="outline"
        size="sm"
        className="flex items-center gap-2 text-xs"
      >
        Sample
        <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </Button>

      {isOpen && (
        <div className="absolute text-primary top-full mt-2 right-0 z-50 bg-white text-background border border-slate-200 rounded-lg shadow-lg overflow-hidden min-w-max">
          {SAMPLES.map((sample) => (
            <button
              key={sample.name}
              onClick={() => {
                onLoadSample(sample.code)
                setIsOpen(false)
              }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-blue-50 hover:text-blue-900 transition-colors border-b border-slate-100 last:border-b-0 text-primary"
            >
              {sample.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
