import { Calendar } from "lucide-react"

interface TaskCardProps {
  title: string
  project: string
  days: number
}

export function TaskCard({ title, project, days }: TaskCardProps) {
  console.log(title, project, days)
  return (
    <div className={`rounded-lg ${days===0?'border-red-400':''} border-2 p-4 space-y-2 flex flex-col`}>
      <h3 className="font-medium text-foreground">{title}</h3>
      <div className="flex items-center justify-between text-sm">
        <p className="text-muted-foreground">{project}</p>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Calendar className="h-3 w-3" />
          <span>{`${days} days remaining`}</span>
        </div>
      </div>
    </div>
  )
}
