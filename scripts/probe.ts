import { writeFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";
import { dmxFetch, dmxGoogleFetch } from "../src/lib/dmx/client";

async function makePng(color: { r: number; g: number; b: number }) {
  return sharp({ create: { width: 256, height: 256, channels: 3, background: color } }).png().toBuffer();
}
function dataUrl(buf: Buffer) {
  return `data:image/png;base64,${buf.toString("base64")}`;
}

async function seedream() {
  const img = await makePng({ r: 200, g: 60, b: 60 });
  const res = await dmxFetch<any>("/responses", {
    method: "POST",
    authMode: "raw",
    body: JSON.stringify({
      model: "doubao-seedream-5.0-lite",
      input: "把背景改成淡蓝色，保持主体不变",
      image: dataUrl(img),
      size: "2K",
      watermark: false
    })
  });
  console.log("[seedream] ok:", JSON.stringify(res).slice(0, 400));
}

async function gemini() {
  const img = await makePng({ r: 60, g: 160, b: 90 });
  const res = await dmxGoogleFetch<any>("/models/gemini-3.1-flash-image:generateContent", {
    method: "POST",
    body: JSON.stringify({
      contents: [{ parts: [{ text: "把背景改成淡黄色" }, { inlineData: { mimeType: "image/png", data: img.toString("base64") } }] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { imageSize: "1K", aspectRatio: "1:1" } }
    })
  });
  const part = res.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData?.data);
  console.log("[gemini] ok, hasImage:", Boolean(part), JSON.stringify(res).slice(0, 200));
}

async function gpt() {
  const img = await makePng({ r: 80, g: 80, b: 200 });
  const tmp = path.join(os.tmpdir(), "probe-gpt.png");
  await writeFile(tmp, img);
  const form = new FormData();
  form.set("model", "gpt-image-2-03");
  form.set("prompt", "把背景改成粉色");
  form.set("size", "1024x1024");
  form.set("quality", "low");
  form.set("n", "1");
  form.append("image", new Blob([await readFile(tmp)]), "probe.png");
  const res = await dmxFetch<any>("/images/edits", { method: "POST", authMode: "bearer", body: form });
  console.log("[gpt] ok:", JSON.stringify(res).slice(0, 300));
}

async function fusionSeedream() {
  const a = await makePng({ r: 200, g: 60, b: 60 });
  const b = await makePng({ r: 60, g: 60, b: 200 });
  const res = await dmxFetch<any>("/responses", {
    method: "POST",
    authMode: "raw",
    body: JSON.stringify({
      model: "doubao-seedream-5.0-lite",
      input: "把两张图融合成一张",
      image: [dataUrl(a), dataUrl(b)],
      size: "2K",
      watermark: false
    })
  });
  console.log("[seedream-fusion] ok:", JSON.stringify(res).slice(0, 300));
}

async function video(model: string) {
  const first = dataUrl(await makePng({ r: 200, g: 60, b: 60 }));
  const last = dataUrl(await makePng({ r: 60, g: 60, b: 200 }));
  const submit = await dmxFetch<any>("/responses", {
    method: "POST",
    authMode: "raw",
    body: JSON.stringify({
      model,
      input: [
        { type: "text", text: "从红色画面平滑过渡到蓝色画面" },
        { type: "image_url", image_url: { url: first }, role: "first_frame" },
        { type: "image_url", image_url: { url: last }, role: "last_frame" }
      ],
      duration: 4,
      resolution: "480p",
      ratio: "adaptive",
      generate_audio: false,
      watermark: false
    })
  });
  console.log(`[${model}] submit:`, JSON.stringify(submit).slice(0, 200));
  const id = submit.id;
  if (!id) return;
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const q = await dmxFetch<any>("/responses", {
      method: "POST",
      authMode: "bearer",
      body: JSON.stringify({ model: "seedance-2-0-get", input: id })
    });
    const text = q.output?.[0]?.content?.[0]?.text;
    const parsed = text ? JSON.parse(text) : {};
    console.log(`[${model}] status:`, parsed.status);
    if (parsed.status === "succeeded") {
      console.log(`[${model}] video_url:`, parsed.content?.video_url);
      return;
    }
    if (parsed.status === "failed" || parsed.status === "expired") {
      console.log(`[${model}] error:`, parsed.error);
      return;
    }
  }
}

const which = process.argv[2];
const tasks: Record<string, () => Promise<void>> = {
  seedream,
  gemini,
  gpt,
  "fusion-seedream": fusionSeedream,
  "video-fast": () => video("doubao-seedance-2-0-fast-260128"),
  "video-std": () => video("doubao-seedance-2-0-260128")
};

(async () => {
  const task = tasks[which];
  if (!task) {
    console.error("usage: probe.ts <seedream|gemini|gpt|fusion-seedream|video-fast|video-std>");
    process.exit(1);
  }
  try {
    await task();
  } catch (e) {
    console.error(`[${which}] ERROR:`, e instanceof Error ? e.message : e);
    process.exit(2);
  }
})();
