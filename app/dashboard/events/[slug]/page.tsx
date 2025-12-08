"use client"

import { Calendar } from "lucide-react"
import { useParams } from "next/navigation"

export default function EventCategoryPage() {
  const params = useParams()
  const slug = params.slug as string
  
  const title = slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  return (
    <div className="flex h-full flex-col items-center justify-center pt-20">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-md border bg-neutral-50">
          <Calendar className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold tracking-tight">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground">
            No content available
          </p>
        </div>
      </div>
    </div>
  )
}

