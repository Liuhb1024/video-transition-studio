export type GenerateRequest = {
  userId: string;
  projectId: string;
  framePairId?: string;
  templateId?: string;
  promptText: string;
  modelId: string;
  params: Record<string, unknown>;
};

export type AdapterResult = {
  videoPath: string;
  thumbnailPath?: string;
  durationMs: number;
  width: number;
  height: number;
};

export interface ModelAdapter {
  id: string;
  submitTask(taskId: string, request: GenerateRequest): Promise<AdapterResult>;
}
