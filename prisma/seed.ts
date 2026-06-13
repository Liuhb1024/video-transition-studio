import { readFileSync, existsSync } from "node:fs";
import { PrismaClient, TransitionCategory } from "@prisma/client";
import { seedPromptAssets } from "./seed-prompt-assets";

function loadEnvLocal() {
  const envPath = ".env.local";
  if (!existsSync(envPath)) return;

  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)\s*$/);
    if (!match || process.env[match[1]]) continue;
    process.env[match[1]] = match[2].trim().replace(/^"|"$/g, "");
  }
}

loadEnvLocal();

const prisma = new PrismaClient();

const parameterSet = [
  { name: "duration", type: "number", label: "时长（秒）", default: 5 },
  { name: "motion_intensity", type: "select", label: "运动强度", default: "适中" },
  { name: "camera_style", type: "text", label: "运镜风格", default: "电影感平稳运镜" }
];

const templates = [
  {
    name: "平滑形变",
    slug: "smooth-morphing",
    category: TransitionCategory.MORPHING,
    description: "主体无缝变形过渡，保持连续的物理形变与几何一致。",
    promptTemplate:
      "制作一段 {{duration}} 秒的电影感图生视频转场。严格从首帧开始、精准落在尾帧。使用无缝形变、连贯的主体结构、稳定光线、{{motion_intensity}}的运动幅度，运镜为{{camera_style}}。避免硬切、闪烁、面部扭曲或物体跳变。"
  },
  {
    name: "柔光溶解",
    slug: "soft-dissolve",
    category: TransitionCategory.DISSOLVE,
    description: "粒子化消散再凝聚，保留构图与色彩的商业级溶解。",
    promptTemplate:
      "在 {{duration}} 秒内将首帧柔和溶解过渡到尾帧。保持构图与色彩的连续性，加入细腻的氛围颗粒和轻微的曝光呼吸感，运动幅度{{motion_intensity}}，运镜为{{camera_style}}。"
  },
  {
    name: "数码故障",
    slug: "digital-glitch-snap",
    category: TransitionCategory.GLITCH,
    description: "RGB 分离、信号干扰与色散偏移，最终干净锁定目标画面。",
    promptTemplate:
      "将首帧通过可控的数码故障转换到尾帧，加入 RGB 通道分离、扫描线干扰、色散偏移与短暂的数据损坏碎片。保持转场可读，能量强度{{motion_intensity}}，结尾干净利落地锁定在尾帧。"
  },
  {
    name: "粒子重组",
    slug: "particle-rebuild",
    category: TransitionCategory.PARTICLE,
    description: "将首帧分解为数千粒子，再于空间中重构出尾帧。",
    promptTemplate:
      "首帧分解为成千上万的细小粒子，在空间中流动后重新组合成尾帧。使用电影级景深、连贯的粒子运动，运镜为{{camera_style}}，结尾平稳收束。时长 {{duration}} 秒。"
  },
  {
    name: "动态涂抹",
    slug: "motion-smear-whip",
    category: TransitionCategory.SMEAR,
    description: "方向性模糊加弹性甩镜，适合短视频的高冲击力转场。",
    promptTemplate:
      "制作高冲击力的甩镜转场。将首帧的边缘涂抹拉伸过渡到尾帧，使用方向性模糊与弹性节奏，不做硬切。首尾主体保持可辨识。运动强度：{{motion_intensity}}。"
  },
  {
    name: "3D 环绕运镜",
    slug: "3d-camera-orbit",
    category: TransitionCategory.CAMERA_3D,
    description: "模拟 3D 视差空间与深度转场，揭示尾帧的电影级运镜。",
    promptTemplate:
      "用电影感 3D 环绕运镜从首帧过渡到尾帧。加入视差、深度分层与稳定的镜头运动，运镜风格为{{camera_style}}，运动幅度{{motion_intensity}}，时长 {{duration}} 秒。"
  },
  {
    name: "漏光绽放",
    slug: "light-leak-bloom",
    category: TransitionCategory.LIGHT_LEAK,
    description: "胶片漏光、柔光溢出与暖调曝光，绽放至目标画面。",
    promptTemplate:
      "使用胶片漏光与柔光绽放从首帧过渡到尾帧。加入镜头光晕、暖调曝光过渡与轻柔的氛围雾气。保留尾帧细节，在 {{duration}} 秒后干净落帧。"
  },
  {
    name: "自定义模板",
    slug: "custom-prompt-shell",
    category: TransitionCategory.CUSTOM,
    description: "灵活的模板，由用户自由编写转场方向。",
    promptTemplate:
      "按照用户给定的方向制作从首帧到尾帧的转场：{{custom_direction}}。保持首尾帧还原、时序一致与电影感运动。时长 {{duration}} 秒。"
  }
];

async function main() {
  for (const template of templates) {
    await prisma.transitionTemplate.upsert({
      where: { slug: template.slug },
      update: {
        name: template.name,
        category: template.category,
        description: template.description,
        promptTemplate: template.promptTemplate,
        parameters:
          template.category === TransitionCategory.CUSTOM
            ? [...parameterSet, { name: "custom_direction", type: "textarea", label: "自定义转场方向", default: "超现实电影感变换" }]
            : parameterSet
      },
      create: {
        ...template,
        parameters:
          template.category === TransitionCategory.CUSTOM
            ? [...parameterSet, { name: "custom_direction", type: "textarea", label: "自定义转场方向", default: "超现实电影感变换" }]
            : parameterSet
      }
    });
  }

  await prisma.modelConfig.upsert({
    where: { slug: "mock-provider" },
    update: {
      type: "MOCK",
      description: "本地确定性兜底生成器。",
      pricingPerGen: 0.01,
      defaultParams: { duration: 4, resolution: "720p" }
    },
    create: {
      name: "模拟生成器",
      slug: "mock-provider",
      provider: "mock",
      type: "MOCK",
      modelId: "mock-transition-v1",
      description: "本地确定性兜底生成器。",
      pricingPerGen: 0.01,
      currency: "USD",
      defaultParams: { duration: 4, resolution: "720p" }
    }
  });

  const modelConfigs = [
    {
      name: "Seedance 2.0 标准版",
      slug: "seedance-2-standard",
      provider: "dmxapi",
      type: "VIDEO" as const,
      modelId: "doubao-seedance-2-0-260128",
      description:
        "Seedance 2.0 专业级多模态视频模型，支持首帧/首尾帧/文生视频，最高 1080p。480p ¥0.462/秒，720p ¥1/秒，1080p ¥2.4956/秒（含输入视频略高）。",
      pricingPerSecond: 1,
      currency: "CNY",
      defaultParams: {
        duration: 4,
        resolution: "720p",
        ratio: "adaptive",
        generate_audio: false,
        watermark: false,
        maxResolution: "1080p",
        pricing: {
          "480p": 0.462,
          "720p": 1,
          "1080p": 2.4956,
          "480p_with_input": 0.562,
          "720p_with_input": 1.217,
          "1080p_with_input": 3.0339
        }
      }
    },
    {
      name: "Seedance 2.0 极速版",
      slug: "seedance-2-fast",
      provider: "dmxapi",
      type: "VIDEO" as const,
      modelId: "doubao-seedance-2-0-fast-260128",
      description:
        "Seedance 2.0 极速版，生成更快，支持首帧/首尾帧/文生视频。480p ¥0.371/秒，720p ¥0.804/秒（含输入视频略高），最高 720p。",
      pricingPerSecond: 0.804,
      currency: "CNY",
      defaultParams: {
        duration: 4,
        resolution: "720p",
        ratio: "adaptive",
        generate_audio: false,
        watermark: false,
        maxResolution: "720p",
        pricing: {
          "480p": 0.371,
          "720p": 0.804,
          "480p_with_input": 0.442,
          "720p_with_input": 0.956
        }
      }
    },
    {
      name: "Kling V3",
      slug: "kling-v3",
      provider: "dmxapi",
      type: "VIDEO" as const,
      modelId: "kling-v3",
      description: "可灵 3.0 首尾帧/单帧生视频，支持人脸。std 0.6-0.9元/秒，pro 0.8-1.2元/秒，4k 3元/秒。",
      pricingPerSecond: 0.8,
      currency: "CNY",
      defaultParams: {
        duration: 5,
        quality_mode: "pro",
        resolution: "pro",
        generate_audio: false,
        cfg_scale: 0.5,
        pricing: {
          std_silent: 0.6,
          std_audio: 0.9,
          pro_silent: 0.8,
          pro_audio: 1.2,
          "4k": 3
        }
      }
    },
    {
      name: "Vidu Q3 Pro",
      slug: "viduq3-pro",
      provider: "dmxapi",
      type: "VIDEO" as const,
      modelId: "viduq3-pro",
      description: "Vidu Q3 Pro 首尾帧/图生视频，支持人脸与音视频直出。540p 0.31元/秒，720p 0.78元/秒，1080p 0.94元/秒。",
      pricingPerSecond: 0.78125,
      currency: "CNY",
      defaultParams: {
        duration: 5,
        resolution: "720p",
        generate_audio: true,
        pricing: {
          "540p": 0.3125,
          "720p": 0.78125,
          "1080p": 0.9375
        }
      }
    },
    {
      name: "DeepSeek V4 Pro 官方版",
      slug: "deepseek-v4-pro-guan",
      provider: "dmxapi",
      type: "LLM" as const,
      modelId: "deepseek-v4-pro-guan",
      description: "DeepSeek 官方直连，上下文 1M，用于 Prompt 生成。输入 ¥3/M tokens，输出 ¥6/M tokens。",
      currency: "CNY",
      defaultParams: { temperature: 0.7, max_tokens: 900, inputPricePerM: 3, outputPricePerM: 6, cacheHitPricePerM: 0.025 }
    },
    {
      name: "豆包 Seed 2.0 Pro 视觉模型",
      slug: "doubao-seed-2-vlm",
      provider: "dmxapi",
      type: "VLM" as const,
      modelId: "doubao-seed-2-0-pro-260215",
      description: "OpenAI 兼容视觉理解模型，用于首尾帧结构化描述（支持 base64 / URL 图片输入）。",
      currency: "CNY",
      defaultParams: { temperature: 0.2, max_tokens: 500 }
    },
    {
      name: "豆包 Seedream 5.0 Lite",
      slug: "doubao-seedream-5-lite",
      provider: "dmxapi",
      type: "IMAGE" as const,
      modelId: "doubao-seedream-5.0-lite",
      description: "图片编辑与多图融合，¥0.22/张。",
      pricingPerGen: 0.22,
      currency: "CNY",
      defaultParams: { size: "2K", quality: "standard" }
    },
    {
      name: "Gemini 3.1 Flash Image",
      slug: "gemini-3-1-flash-image",
      provider: "dmxapi",
      type: "IMAGE" as const,
      modelId: "gemini-3.1-flash-image",
      description: "Gemini 图片编辑与多图融合，按 token 计费（2.5 折渠道价）。",
      currency: "CNY",
      defaultParams: { size: "1024x1024", inputPricePerM: 0.456, outputPricePerM: 109.5 }
    },
    {
      name: "GPT Image 2",
      slug: "gpt-image-2-03",
      provider: "dmxapi",
      type: "IMAGE" as const,
      modelId: "gpt-image-2-03",
      description: "OpenAI 图片编辑，固定 ¥0.3/次，建议 4K 最有性价比。",
      pricingPerGen: 0.3,
      currency: "CNY",
      defaultParams: { size: "1024x1024" }
    }
  ];

  for (const model of modelConfigs) {
    await prisma.modelConfig.upsert({
      where: { slug: model.slug },
      update: model,
      create: model
    });
  }

  await seedPromptAssets(prisma);
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
