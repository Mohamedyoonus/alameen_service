import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { initials } from "@/utils/format";

interface EntityAvatarProps {
  name: string;
  className?: string;
  muted?: boolean;
}

export function EntityAvatar({ name, className, muted = false }: EntityAvatarProps) {
  return (
    <Avatar className={cn("size-8", className)}>
      <AvatarFallback
        className={cn(
          "text-xs font-medium",
          muted ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary",
        )}
      >
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
