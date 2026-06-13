export function formatDmxError(payload: unknown): string {
  if (typeof payload === "object" && payload !== null) {
    const root = payload as { error?: { code?: string; message?: string }; message?: string };
    const code = root.error?.code ?? "";
    const message = root.error?.message ?? root.message ?? "";
    if (code.includes("PrivacyInformation") || /real person/i.test(message)) {
      return "输入图片可能包含真人肖像，Seedance 无法处理。请换用插画、3D 渲染、产品图等非真人素材。";
    }
    if (message) return message;
  }
  if (typeof payload === "string" && payload) return payload;
  return JSON.stringify(payload);
}
