import { ChevronLeft } from "lucide-react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";

export default function BackButton() {
    const router = useRouter();
  return (
    <Button
      onClick={() => {
        router.back();
      }}
      variant="ghost"
      size="sm"
      className="gap-2 text-foreground hover:bg-secondary"
    >
      <ChevronLeft className="w-4 h-4" />
      Back
    </Button>
  );
}
