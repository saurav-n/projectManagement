import { Video, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MeetingCardProps {
  title: string
  time: string
  participants: number
}

export function MeetingCard({ title, time, participants }: MeetingCardProps) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-card-secondary p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Video className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="font-medium text-foreground">{title}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{time}</span>
            <span>•</span>
            <span>{participants} participants</span>
          </div>
        </div>
      </div>
      <Button size="sm" className="bg-primary hover:bg-primary/90">
        Join
      </Button>
    </div>
  )
}
