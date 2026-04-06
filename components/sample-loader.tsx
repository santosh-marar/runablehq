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
        <ChevronDown
          size={14}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </Button>

      {isOpen && (
        <div className="absolute top-full right-0 z-50 mt-2 min-w-max overflow-hidden rounded-md border-border  border-slate-200 bg-white text-primary shadow-lg">
          {SAMPLES.map((sample) => (
            <Button
            variant={"ghost"}
              key={sample.name}
              onClick={() => {
                onLoadSample(sample.code)
                setIsOpen(false)
              }}
              className="flex w-full rounded-none border-border text-sm font-normal"
            >
              {sample.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
