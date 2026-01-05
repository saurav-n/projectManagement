import { MouseEventHandler, ReactNode } from "react";
import { Button } from "../ui/button";

interface NavBtnProps {
  icon:ReactNode
  title:string
  isActive:boolean
  onClick:MouseEventHandler<HTMLButtonElement>
}

export default function NavBtn({ icon, title, isActive,onClick }: NavBtnProps) {
  return (
    <Button
    className="!justify-start w-full"
    onClick={onClick}
    variant={isActive ? "default" : "ghost"}
    >
        {icon}
        <span className="">{title}</span>
    </Button>
  )
}