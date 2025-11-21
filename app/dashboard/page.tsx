import { Button } from "@/components/ui/button"
import { Inbox } from "lucide-react"

export default function DashboardPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-md border bg-neutral-50">
          <Inbox className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold tracking-tight">
            Your dashboard is empty.
          </h3>
          <p className="text-sm text-muted-foreground">
            Once you add content, that data will display here.
          </p>
        </div>
        <Button size="lg">Create New</Button>
      </div>
    </div>
  )
}
