import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "motion/react";
import type { ComponentType } from "react";

interface ComingSoonProps {
  /** lucide icon for the module crest. */
  icon: ComponentType<{ className?: string }>;
  /** Module display name, e.g. "Guests". */
  title: string;
  /** Short one-line description of the module's purpose. */
  description: string;
  /** Optional eyebrow label above the title (defaults to "Hotel PMS"). */
  eyebrow?: string;
}

/**
 * "Coming soon" placeholder used by every module page that has not yet been
 * fully implemented. A crest card with an entrance animation keeps the
 * interface feeling finished while the module is built.
 */
export function ComingSoon({
  icon: Icon,
  title,
  description,
  eyebrow = "Hotel PMS",
}: ComingSoonProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Card className="overflow-hidden border-border bg-card shadow-elevated">
          <CardHeader className="items-center gap-4 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-accent/40 bg-accent/10">
              <Icon className="h-8 w-8 text-accent" />
            </span>
            <div>
              <p className="eyebrow text-accent/80">{eyebrow}</p>
              <CardTitle className="mt-2 font-display text-2xl font-semibold tracking-wide text-foreground">
                {title}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-center">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
            <div className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-accent">
                Coming soon
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
