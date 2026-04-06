"use client"

import React, { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Copy, Trash2, Edit2, ExternalLink, Loader2 } from "lucide-react"
import Link from "next/link"
import UserProfile from "./user-profile"

interface Component {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

export function ComponentsDashboard() {
  const [components, setComponents] = useState<Component[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [message, setMessage] = useState("")
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    fetchComponents()
  }, [])

  const fetchComponents = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/component/list")
      const data = await response.json()

      if (data.success) {
        setComponents(data.data)
      } else {
        setMessage("Failed to fetch components")
      }
    } catch (error) {
      setMessage("Error loading components")
      console.error("Fetch error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this component?")) return

    try {
      const response = await fetch(`/api/component/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setComponents(components.filter((c) => c.id !== id))
        setMessage("Component deleted successfully")
        setTimeout(() => setMessage(""), 3000)
      } else {
        setMessage("Failed to delete component")
      }
    } catch (error) {
      setMessage("Error deleting component")
      console.error("Delete error:", error)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Components Library
            </h1>
            <p className="mt-2 text-slate-600">
              Manage and view your saved React components
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button className="flex items-center gap-2">
                <Edit2 size={18} />
                Create New Component
              </Button>
            </Link>
            <UserProfile />
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-4 rounded-lg p-4 ${message.includes("Error") || message.includes("Failed") ? "bg-red-50 text-red-800" : "bg-green-50 text-green-800"}`}>
            {message}
          </div>
        )}

        {/* Components List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-slate-400" size={32} />
          </div>
        ) : components.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
            <p className="text-slate-500">No components saved yet</p>
            <Link href="/">
              <Button className="mt-4">Create Your First Component</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {components.map((component) => (
              <div
                key={component.id}
                className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {component.name}
                  </h3>
                  {component.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {component.description}
                    </p>
                  )}
                </div>

                <div className="mb-4 space-y-1 text-xs text-slate-500">
                  <p>ID: {component.id.slice(0, 12)}...</p>
                  <p>
                    Created:{" "}
                    {new Date(component.createdAt).toLocaleDateString()}
                  </p>
                  <p>
                    Updated:{" "}
                    {new Date(component.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleCopyId(component.id)}
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                  >
                    {copiedId === component.id ? (
                      <>✓ Copied</>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy ID
                      </>
                    )}
                  </Button>

                  <Link href={`/?id=${component.id}`}>
                    <Button variant="outline" size="sm" className="flex items-center gap-2">
                      <ExternalLink size={14} />
                      <span className="sr-only">Edit</span>
                    </Button>
                  </Link>

                  <Button
                    onClick={() => handleDelete(component.id)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={14} />
                    <span className="sr-only">Delete</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
