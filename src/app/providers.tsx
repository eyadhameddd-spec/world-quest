"use client";
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { Shell } from "@/components/navigation/Shell";
import { Skeleton } from "@/components/ui";
import { AppProvider, useApp } from "@/hooks/useApp";

// Pages read saved progress, so they render only after it has loaded.
function Gate({ children }: { children: ReactNode }) {
  return useApp().ready ? children : <Skeleton />;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <Shell>
          <Gate>{children}</Gate>
        </Shell>
      </AppProvider>
    </MotionConfig>
  );
}
