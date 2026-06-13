"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { useUploadStore } from "@/features/assets/upload-store";

const acceptedTypes = ["image/png", "image/jpeg", "image/webp"];
const maxSize = 20 * 1024 * 1024;
const statusLabels: Record<string, string> = { queued: "排队中", uploading: "上传中", done: "已完成", error: "失败" };

export function AssetUploader({ projectId, onUploaded }: { projectId?: string; onUploaded?: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setDragging] = useState(false);
  const { items, upsert, patch } = useUploadStore();

  async function uploadFiles(fileList: FileList | File[]) {
    for (const file of Array.from(fileList)) {
      const id = uuidv4();
      upsert({ id, fileName: file.name, progress: 0, status: "queued" });

      if (!acceptedTypes.includes(file.type)) {
        patch(id, { status: "error", error: "仅支持 PNG、JPG、WEBP 格式。" });
        continue;
      }

      if (file.size > maxSize) {
        patch(id, { status: "error", error: "文件不能超过 20MB。" });
        continue;
      }

      const body = new FormData();
      body.append("file", file);
      if (projectId) body.append("projectId", projectId);
      patch(id, { status: "uploading", progress: 25 });

      try {
        const response = await fetch("/api/assets/upload", {
          method: "POST",
          body
        });
        patch(id, { progress: 85 });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error ?? "上传失败");
        }

        patch(id, { status: "done", progress: 100 });
        onUploaded?.();
      } catch (error) {
        patch(id, { status: "error", error: error instanceof Error ? error.message : "上传失败" });
      }
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void uploadFiles(event.dataTransfer.files);
        }}
        className={`rounded-lg border border-dashed bg-card p-10 text-center transition-colors ${
          isDragging ? "border-primary bg-primary/5" : "border-border"
        }`}
      >
        <UploadCloud className="mx-auto h-10 w-10 text-primary" />
        <h2 className="mt-4 text-lg font-semibold">上传图片</h2>
        <p className="mt-2 text-sm text-muted-foreground">支持 PNG、JPG、WEBP，单个文件最大 20MB。</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => event.target.files && void uploadFiles(event.target.files)}
        />
        <Button className="mt-5" onClick={() => inputRef.current?.click()}>
          选择文件
        </Button>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-md border bg-card p-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="truncate font-medium">{item.fileName}</span>
              <span className="text-muted-foreground">{statusLabels[item.status] ?? item.status}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${item.progress}%` }} />
            </div>
            {item.error && <p className="mt-2 text-destructive">{item.error}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
