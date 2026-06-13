export type ImageEditRequest = {
  assetPaths: string[];
  prompt: string;
  projectId?: string;
  userId: string;
  mode: "style-transfer" | "enhance" | "fusion";
  aspectRatio?: string;
};

export type ImageEditResult = {
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
};

export interface ImageAdapter {
  id: string;
  edit(request: ImageEditRequest): Promise<ImageEditResult>;
}
