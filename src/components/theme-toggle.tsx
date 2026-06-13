"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme-provider";
import type { Theme } from "@/lib/theme/constants";

type Props = {
  variant?: "icon" | "menu";
};

const OPTIONS: Array<{ value: Theme; label: string; icon: React.ReactNode }> = [
  { value: "light", label: "浅色", icon: <Sun className="h-4 w-4" /> },
  { value: "dark", label: "夜间", icon: <Moon className="h-4 w-4" /> },
  { value: "system", label: "跟随系统", icon: <Monitor className="h-4 w-4" /> }
];

export function ThemeToggle({ variant = "icon" }: Props) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (variant === "icon") {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={resolvedTheme === "dark" ? "切换到浅色模式" : "切换到夜间模式"}
        onClick={toggleTheme}
        suppressHydrationWarning
      >
        {!mounted ? <Moon className="h-4 w-4" /> : resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>
    );
  }

  if (!mounted) {
    return (
      <Button type="button" variant="outline" size="sm" className="gap-2" suppressHydrationWarning>
        <Monitor className="h-4 w-4" />
        主题
      </Button>
    );
  }

  const active = OPTIONS.find((item) => item.value === theme) ?? OPTIONS[2];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="gap-2">
          {active.icon}
          {active.label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {OPTIONS.map((item) => (
          <DropdownMenuItem key={item.value} onClick={() => setTheme(item.value)} className="gap-2">
            {item.icon}
            {item.label}
            {theme === item.value ? " ✓" : ""}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
