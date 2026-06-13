import { MockAdapter } from "./mock-adapter";
import { SeedanceAdapter } from "./seedance-adapter";
import { KlingV3Adapter } from "./kling-v3-adapter";
import { ViduQ3ProAdapter } from "./viduq3-pro-adapter";
import type { ModelAdapter } from "./types";

export function createGenerationAdapter(modelId: string): ModelAdapter {
  if (modelId === "doubao-seedance-2-0-260128" || modelId === "doubao-seedance-2-0-fast-260128") {
    return new SeedanceAdapter(modelId);
  }
  if (modelId === "kling-v3") return new KlingV3Adapter();
  if (modelId === "viduq3-pro") return new ViduQ3ProAdapter();
  return new MockAdapter();
}
