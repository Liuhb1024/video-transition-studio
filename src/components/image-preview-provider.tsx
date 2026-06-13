"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type PreviewItem = { src: string; title?: string };

type ImagePreviewContextValue = {
  openPreview: (item: PreviewItem) => void;
  closePreview: () => void;
};

const ImagePreviewContext = createContext<ImagePreviewContextValue | null>(null);

export function ImagePreviewProvider({ children }: { children: React.ReactNode }) {
  const [preview, setPreview] = useState<PreviewItem | null>(null);

  const openPreview = useCallback((item: PreviewItem) => {
    if (item.src) setPreview(item);
  }, []);

  const closePreview = useCallback(() => setPreview(null), []);

  const value = useMemo(() => ({ openPreview, closePreview }), [openPreview, closePreview]);

  return (
    <ImagePreviewContext.Provider value={value}>
      {children}
      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && closePreview()}>
        <DialogContent className="items-center border-none bg-transparent p-2 shadow-none sm:max-w-[min(92vw,960px)]">
          {preview?.title ? (
            <DialogHeader className="w-full">
              <DialogTitle className="text-center text-foreground">{preview.title}</DialogTitle>
            </DialogHeader>
          ) : null}
          {preview?.src ? (
            <div className="flex w-full items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- 动态 /api/media 原图预览 */}
              <img src={preview.src} alt={preview.title ?? "图片预览"} className="max-h-[80vh] w-auto max-w-full rounded-lg object-contain shadow-2xl" />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </ImagePreviewContext.Provider>
  );
}

export function useImagePreview() {
  const ctx = useContext(ImagePreviewContext);
  if (!ctx) throw new Error("useImagePreview 必须在 ImagePreviewProvider 内使用");
  return ctx;
}
