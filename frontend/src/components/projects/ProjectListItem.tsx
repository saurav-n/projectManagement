interface ProjectListItemProps {
  name:string
}

export default function ProjectListItem({ name }: ProjectListItemProps) {
  return (
    <div className="flex gap-1 items-center">
        <span className="w-4 h-4 rounded-xs text-sm bg-primary p-1 text-primary-foreground uppercase flex items-center justify-center">
            {name.charAt(0)}
        </span>
        <span className="text-sm font-medium text-muted-foreground">{name}</span>
    </div>
  )
}