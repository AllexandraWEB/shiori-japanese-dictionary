import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className={cn("w-full px-[var(--page-gutter)]", className)}>
      {children}
    </div>
  );
}
