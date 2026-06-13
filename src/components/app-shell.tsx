"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { Film, FolderKanban, LayoutTemplate, LogOut, Menu, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

const navItems = [
  { href: "/projects", label: "工作台", icon: FolderKanban },
  { href: "/templates", label: "模板库", icon: LayoutTemplate },
  { href: "/settings", label: "模型设置", icon: Settings }
] as const;

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  "/projects": { title: "工作台", subtitle: "数据概览与项目管理" },
  "/templates": { title: "模板库", subtitle: "浏览内置转场配方" },
  "/settings": { title: "模型设置", subtitle: "连接状态与模型配置" }
};

type AppUser = {
  name?: string | null;
  email?: string | null;
};

function initials(user?: AppUser | null) {
  const source = user?.name?.trim() || user?.email?.trim() || "U";
  return source.slice(0, 2).toUpperCase();
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export function AppShell({ children, user }: { children: React.ReactNode; user?: AppUser | null }) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const meta = pageMeta[pathname] ?? { title: "转场工作台", subtitle: "AI 视频转场创作" };

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-[240px] border-r bg-card/80 backdrop-blur md:block">
        <div className="flex h-16 items-center gap-2 border-b px-5">
          <Link href="/projects" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Film className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-none">转场工作台</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Transition Studio</p>
            </div>
          </Link>
        </div>
        <nav className="space-y-1 p-3">
          <NavLinks pathname={pathname} />
        </nav>
      </aside>

      <div className="md:pl-[240px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="打开导航">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] p-0">
                <SheetHeader className="border-b px-5 py-4 text-left">
                  <SheetTitle className="flex items-center gap-2">
                    <Film className="h-4 w-4 text-primary" />
                    转场工作台
                  </SheetTitle>
                </SheetHeader>
                <nav className="space-y-1 p-3">
                  <NavLinks pathname={pathname} />
                </nav>
              </SheetContent>
            </Sheet>
            <div>
              <p className="text-xs text-muted-foreground">{meta.subtitle}</p>
              <h1 className="text-base font-semibold">{meta.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle variant="menu" />
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{initials(user)}</AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <p className="text-sm font-medium">{user?.name || "创作者"}</p>
                <p className="text-xs font-normal text-muted-foreground">{user?.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">设置</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  queryClient.clear();
                  void signOut({ callbackUrl: "/" });
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border/70 bg-card/60 p-12 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
