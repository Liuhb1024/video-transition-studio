"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, Download, LayoutGrid, LogOut, Settings, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

type Props = {
  projectId: string;
  initialName: string;
  timelineId?: string;
  userName?: string | null;
  userEmail?: string | null;
};

export function CanvasTopbar({ projectId, initialName, timelineId, userName, userEmail }: Props) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(initialName);
  const [exportText, setExportText] = useState<string>("导出 MP4");

  const rename = useMutation({
    mutationFn: async (value: string) => {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: value })
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["canvas-project", projectId] })
  });

  const checkModel = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-dmx" })
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<{ ok: boolean }>;
    }
  });

  const runExport = useMutation({
    mutationFn: async () => {
      if (!timelineId) throw new Error("缺少时间线");
      const res = await fetch("/api/exports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, timelineId })
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<{ job: { id: string } }>;
    },
    onSuccess: ({ job }) => {
      setExportText("导出中…");
      const source = new EventSource(`/api/exports/${job.id}/stream`);
      source.onmessage = (event) => {
        const data = JSON.parse(event.data) as { status: string; progress?: number; outputUrl?: string | null };
        if (data.status === "COMPLETED") {
          source.close();
          setExportText("导出 MP4");
          if (data.outputUrl) window.open(data.outputUrl);
        } else if (data.status === "FAILED") {
          source.close();
          setExportText("导出失败");
        } else {
          setExportText(`导出 ${data.progress ?? 0}%`);
        }
      };
      source.onerror = () => source.close();
    }
  });

  const connected = checkModel.data?.ok;
  const initial = (userName ?? userEmail ?? "U").trim().charAt(0).toUpperCase();

  return (
    <header className="flex h-14 items-center gap-3 border-b border-border/50 bg-card/70 px-4 backdrop-blur-md">
      <Button variant="outline" size="sm" className="shrink-0 gap-1.5" asChild>
        <Link href="/projects">
          <ArrowLeft className="h-3.5 w-3.5" />
          返回工作台
        </Link>
      </Button>

      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        onBlur={() => name.trim() && name !== initialName && rename.mutate(name.trim())}
        className="w-64 rounded-md bg-transparent px-2 py-1 text-sm font-semibold outline-none hover:bg-muted/40 focus:bg-muted/60"
      />

      <button
        type="button"
        onClick={() => checkModel.mutate()}
        className="flex items-center gap-1.5 rounded-full border border-border/60 px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
      >
        {checkModel.isPending ? (
          <Wifi className="h-3.5 w-3.5 animate-pulse" />
        ) : connected ? (
          <Wifi className="h-3.5 w-3.5 text-emerald-400" />
        ) : (
          <WifiOff className="h-3.5 w-3.5" />
        )}
        {checkModel.isPending ? "检测中" : connected ? "模型已连接" : checkModel.isError ? "连接失败" : "检测连接"}
      </button>

      <div className="flex-1" />

      <ThemeToggle />

      <button
        type="button"
        onClick={() => runExport.mutate()}
        disabled={!timelineId || runExport.isPending}
        className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
      >
        <Download className="h-3.5 w-3.5" /> {exportText}
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-1 rounded-full border border-border/60 p-0.5 pr-1.5 hover:bg-muted/40"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {initial}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel className="truncate font-normal text-xs text-muted-foreground">
            {userEmail ?? userName}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/projects" className="flex cursor-pointer items-center gap-2">
              <LayoutGrid className="h-4 w-4" /> 切换项目
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings" className="flex cursor-pointer items-center gap-2">
              <Settings className="h-4 w-4" /> 模型设置
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => {
              queryClient.clear();
              void signOut({ callbackUrl: "/" });
            }}
          >
            <LogOut className="h-4 w-4" /> 退出登录
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
