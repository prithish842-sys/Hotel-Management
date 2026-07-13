import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  /** Optional label rendered next to the spinner. */
  label?: string;
  className?: string;
  /** Fill the parent height (use inside flex containers). */
  fullHeight?: boolean;
}

/**
 * Centered luxury loading indicator — a single brushed-gold spinner with an
 * optional eyebrow label. Used by pages and panels while backend queries
 * resolve.
 */
export function LoadingState({
  label = "Loading",
  className,
  fullHeight = false,
}: LoadingStateProps) {
  return (
    <output
      className={cn(
        "flex items-center justify-center",
        fullHeight && "min-h-[40vh]",
        className,
      )}
      aria-live="polite"
      data-ocid="loading_state"
    >
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
        <span className="font-mono text-xs uppercase tracking-[0.2em]">
          {label}
        </span>
      </div>
    </output>
  );
}
