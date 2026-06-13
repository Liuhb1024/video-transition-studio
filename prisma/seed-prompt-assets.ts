import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

type Difficulty = "easy" | "medium" | "hard";

type SeedPrompt = {
  category: string;
  tags: string[];
  title: string;
  promptZh: string;
  promptEn: string | null;
  description: string;
  difficulty: Difficulty;
  source: string;
  sortOrder: number;
};

const promptFiles = [
  ["docs/prompt-assets/01-glitch/prompts.md", "glitch"],
  ["docs/prompt-assets/02-dissolve/prompts.md", "dissolve"],
  ["docs/prompt-assets/03-particle/prompts.md", "particle"],
  ["docs/prompt-assets/04-3d-orbit/prompts.md", "3d-orbit"],
  ["docs/prompt-assets/05-light-leak/prompts.md", "light-leak"],
  ["docs/prompt-assets/06-smear/prompts.md", "smear"],
  ["docs/prompt-assets/07-morph/prompts.md", "morph"],
  ["docs/prompt-assets/08-cinematic/prompts.md", "cinematic"],
  ["docs/prompt-assets/09-i2v-single-frame/prompts.md", "i2v"]
] as const;

function normalizeDifficulty(value: string | undefined): Difficulty {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "hard") return "hard";
  if (normalized === "easy") return "easy";
  return "medium";
}

function readMeta(block: string, label: string): string {
  const pattern = new RegExp(`(?:-\\s*)?\\*\\*${label}\\s*[:：]?\\*\\*\\s*[:：]?\\s*([^\\n]+)`);
  return block.match(pattern)?.[1]?.trim() ?? "";
}

function parseTags(value: string): string[] {
  const backtickTags = Array.from(value.matchAll(/`([^`]+)`/g)).map((match) => match[1].trim());
  if (backtickTags.length > 0) return backtickTags;
  return value
    .split(/[，,、]/)
    .map((tag) => tag.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

function parseHeading(heading: string) {
  const slashParts = heading.split(/\s+\/\s+/).map((part) => part.trim());
  if (slashParts.length >= 2) {
    return {
      code: slashParts[0],
      title: slashParts[1],
      difficulty: slashParts[2]
    };
  }

  const dashParts = heading.split(/\s+[—-]\s+/).map((part) => part.trim());
  return {
    code: dashParts[0] ?? heading.trim(),
    title: dashParts.slice(1).join(" — ") || heading.trim(),
    difficulty: undefined
  };
}

export function parsePromptMarkdown(content: string, category: string): SeedPrompt[] {
  const headingMatches = Array.from(content.matchAll(/^##\s+(.+)$/gm));

  return headingMatches.map((match, index) => {
    const next = headingMatches[index + 1];
    const block = content.slice(match.index ?? 0, next?.index ?? content.length);
    const { code, title, difficulty: headingDifficulty } = parseHeading(match[1]);
    const difficulty = normalizeDifficulty(readMeta(block, "难度") || headingDifficulty);
    const tags = parseTags(readMeta(block, "标签"));
    const description = readMeta(block, "适用场景");
    const source = readMeta(block, "来源") || "docs/prompt-assets";
    const codeBlock = block.match(/```[^\n]*\n([\s\S]*?)```/);
    const promptZh = codeBlock?.[1]?.trim();

    if (!promptZh) {
      throw new Error(`Prompt 资产缺少代码块：${category}/${code}`);
    }

    return {
      category,
      tags,
      title,
      promptZh,
      promptEn: null,
      description,
      difficulty,
      source,
      sortOrder: index
    };
  });
}

export async function seedPromptAssets(prisma: PrismaClient) {
  const allPrompts: SeedPrompt[] = [];

  for (const [file, category] of promptFiles) {
    const content = await readFile(path.join(process.cwd(), file), "utf8");
    allPrompts.push(...parsePromptMarkdown(content, category));
  }

  for (const prompt of allPrompts) {
    await prisma.promptAsset.upsert({
      where: {
        title_category: {
          title: prompt.title,
          category: prompt.category
        }
      },
      update: {
        tags: prompt.tags,
        promptZh: prompt.promptZh,
        promptEn: prompt.promptEn,
        description: prompt.description,
        difficulty: prompt.difficulty,
        source: prompt.source,
        sortOrder: prompt.sortOrder,
        isActive: true
      },
      create: prompt
    });
  }

  console.log(`Seeded ${allPrompts.length} prompt assets.`);
  return allPrompts.length;
}
