"use client";

import { ThemeToggle } from "@/components/theme-toggle";

export function LandingNavActions({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <ThemeToggle />
      {children}
    </div>
  );
}
