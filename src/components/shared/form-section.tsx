import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FormSectionProps {
  step?: string;
  icon?: LucideIcon;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/** A titled card grouping related form fields. */
export function FormSection({ step, icon: Icon, title, description, children, className }: FormSectionProps) {
  return (
    <Card className={cn("gap-0 py-0", className)}>
      <CardHeader className="flex items-start gap-3 border-b py-4">
        {step || Icon ? (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
            {Icon ? <Icon className="size-4" /> : step}
          </span>
        ) : null}
        <div className="min-w-0 space-y-0.5">
          <CardTitle className="text-sm font-semibold">
            {step ? <span className="mr-1.5 text-muted-foreground">Section {step}</span> : null}
            {title}
          </CardTitle>
          {description ? <CardDescription className="text-xs">{description}</CardDescription> : null}
        </div>
      </CardHeader>
      <CardContent className="py-5">{children}</CardContent>
    </Card>
  );
}
