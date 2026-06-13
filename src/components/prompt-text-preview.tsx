"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

type PromptPreviewItem = { title: string; text: string; badge?: string };

type PromptTextPreviewContextValue = {
  openPromptPreview: (item: PromptPreviewItem) => void;
};

const PromptTextPreviewContext = createContext<PromptTextPreviewContextValue | null>(null);

export function PromptTextPreviewProvider({ children }: { children: React.ReactNode }) {
  const [preview, setPreview] = useState<PromptPreviewItem | null>(null);

  const openPromptPreview = useCallback((item: PromptPreviewItem) => {
    if (item.text.trim()) setPreview(item);
  }, []);

  const value = useMemo(() => ({ openPromptPreview }), [openPromptPreview]);

  return (
    <PromptTextPreviewContext.Provider value={value}>
      {children}
      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-h-[85vh] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="pr-6 text-base leading-snug">{preview?.title}</DialogTitle>
            {preview?.badge ? <p className="text-xs text-muted-foreground">{preview.badge}</p> : null}
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] rounded-md border border-border/60 bg-muted/30 p-3">
            <pre className="whitespace-pre-wrap font-mono text-xs leading-5 text-foreground">{preview?.text}</pre>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </PromptTextPreviewContext.Provider>
  );
}

export function usePromptTextPreview() {
  const ctx = useContext(PromptTextPreviewContext);
  if (!ctx) throw new Error("usePromptTextPreview must be used within PromptTextPreviewProvider");
  return ctx;
}
