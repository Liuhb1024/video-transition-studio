import { create } from "zustand";

export type UploadItem = {
  id: string;
  fileName: string;
  progress: number;
  status: "queued" | "uploading" | "done" | "error";
  error?: string;
};

type UploadState = {
  items: UploadItem[];
  upsert: (item: UploadItem) => void;
  patch: (id: string, item: Partial<UploadItem>) => void;
};

export const useUploadStore = create<UploadState>((set) => ({
  items: [],
  upsert: (item) =>
    set((state) => ({
      items: [item, ...state.items.filter((existing) => existing.id !== item.id)]
    })),
  patch: (id, item) =>
    set((state) => ({
      items: state.items.map((existing) => (existing.id === id ? { ...existing, ...item } : existing))
    }))
}));
