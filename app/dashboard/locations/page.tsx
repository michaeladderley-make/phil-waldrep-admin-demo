"use client"

import { Button } from "@/components/ui/button"
import { MapPin } from "lucide-react"

export default function LocationsPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-md border bg-neutral-50">
          <MapPin className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold tracking-tight">
            You don't have any locations.
          </h3>
          <p className="text-sm text-muted-foreground">
            Add locations to track them here.
          </p>
        </div>
        <Button size="lg">Add Location</Button>
      </div>
    </div>
  )
}

