import { invalidateUserStorageCache } from "@/lib/storage";
import { validateDmxBaseUrl } from "@/lib/dmx/url";
import { decryptSecret, encryptSecret, maskSecret } from "@/lib/crypto/secrets";
import { prisma } from "@/lib/prisma";

export type UserCosConfig = {
  secretId: string;
  secretKey: string;
  bucket: string;
  region: string;
  prefix: string;
  cdnDomain?: string | null;
};

export type ResolvedDmxConfig = {
  apiKey: string;
  baseUrl: string;
  source: "user" | "env";
};

export type IntegrationView = {
  dmx: {
    configured: boolean;
    baseUrl: string;
    maskedKey: string | null;
  };
  cos: {
    enabled: boolean;
    bucket: string | null;
    region: string;
    prefix: string | null;
    cdnDomain: string | null;
    maskedSecretId: string | null;
    hasSecretKey: boolean;
  };
};

const cache = new Map<string, { at: number; row: Awaited<ReturnType<typeof loadIntegrationRow>> }>();
const TTL_MS = 30_000;

async function loadIntegrationRow(userId: string) {
  return prisma.userIntegration.findUnique({ where: { userId } });
}

async function getRow(userId: string) {
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.row;
  const row = await loadIntegrationRow(userId);
  cache.set(userId, { at: Date.now(), row });
  return row;
}

export function invalidateUserIntegrationCache(userId: string) {
  cache.delete(userId);
}

function envDmxConfig(): ResolvedDmxConfig | null {
  const apiKey = process.env.DMXAPI_KEY;
  if (!apiKey) return null;
  return {
    apiKey,
    baseUrl: process.env.DMXAPI_BASE_URL ?? "https://www.dmxapi.cn/v1",
    source: "env"
  };
}

export async function resolveDmxConfig(userId?: string): Promise<ResolvedDmxConfig> {
  if (userId) {
    const row = await getRow(userId);
    if (row?.dmxApiKeyEnc) {
      return {
        apiKey: decryptSecret(row.dmxApiKeyEnc),
        baseUrl: row.dmxBaseUrl ?? process.env.DMXAPI_BASE_URL ?? "https://www.dmxapi.cn/v1",
        source: "user"
      };
    }
  }
  const env = envDmxConfig();
  if (!env) throw new Error("未配置 DMXAPI Key，请在模型设置页填入或设置环境变量 DMXAPI_KEY");
  return env;
}

export async function resolveCosConfig(userId: string): Promise<UserCosConfig | null> {
  const row = await getRow(userId);
  if (!row?.useOwnCos || !row.cosSecretIdEnc || !row.cosSecretKeyEnc || !row.cosBucket) return null;
  return {
    secretId: decryptSecret(row.cosSecretIdEnc),
    secretKey: decryptSecret(row.cosSecretKeyEnc),
    bucket: row.cosBucket,
    region: row.cosRegion ?? "ap-guangzhou",
    prefix: row.cosPrefix ?? "vts",
    cdnDomain: row.cosCdnDomain
  };
}

export async function getIntegrationView(userId: string): Promise<IntegrationView> {
  const row = await getRow(userId);
  const dmxKey = row?.dmxApiKeyEnc ? decryptSecret(row.dmxApiKeyEnc) : null;
  const cosSecretId = row?.cosSecretIdEnc ? decryptSecret(row.cosSecretIdEnc) : null;
  return {
    dmx: {
      configured: Boolean(dmxKey),
      baseUrl: row?.dmxBaseUrl ?? process.env.DMXAPI_BASE_URL ?? "https://www.dmxapi.cn/v1",
      maskedKey: maskSecret(dmxKey)
    },
    cos: {
      enabled: Boolean(row?.useOwnCos),
      bucket: row?.cosBucket ?? null,
      region: row?.cosRegion ?? "ap-guangzhou",
      prefix: row?.cosPrefix ?? null,
      cdnDomain: row?.cosCdnDomain ?? null,
      maskedSecretId: maskSecret(cosSecretId),
      hasSecretKey: Boolean(row?.cosSecretKeyEnc)
    }
  };
}

export type SaveIntegrationInput = {
  dmxApiKey?: string | null;
  dmxBaseUrl?: string | null;
  useOwnCos?: boolean;
  cosSecretId?: string | null;
  cosSecretKey?: string | null;
  cosBucket?: string | null;
  cosRegion?: string | null;
  cosPrefix?: string | null;
  cosCdnDomain?: string | null;
};

export async function saveUserIntegration(userId: string, input: SaveIntegrationInput) {
  const existing = await loadIntegrationRow(userId);
  const data: Record<string, unknown> = {};

  if (input.dmxBaseUrl !== undefined) {
    data.dmxBaseUrl = input.dmxBaseUrl ? validateDmxBaseUrl(input.dmxBaseUrl) : null;
  }
  if (input.dmxApiKey !== undefined) {
    data.dmxApiKeyEnc = input.dmxApiKey ? encryptSecret(input.dmxApiKey) : null;
  }
  if (input.useOwnCos !== undefined) data.useOwnCos = input.useOwnCos;
  if (input.cosBucket !== undefined) data.cosBucket = input.cosBucket || null;
  if (input.cosRegion !== undefined) data.cosRegion = input.cosRegion || "ap-guangzhou";
  if (input.cosPrefix !== undefined) data.cosPrefix = input.cosPrefix || null;
  if (input.cosCdnDomain !== undefined) data.cosCdnDomain = input.cosCdnDomain || null;
  if (input.cosSecretId !== undefined) {
    data.cosSecretIdEnc = input.cosSecretId ? encryptSecret(input.cosSecretId) : null;
  }
  if (input.cosSecretKey !== undefined) {
    data.cosSecretKeyEnc = input.cosSecretKey ? encryptSecret(input.cosSecretKey) : null;
  }

  const row = existing
    ? await prisma.userIntegration.update({ where: { userId }, data })
    : await prisma.userIntegration.create({ data: { userId, ...data } });

  invalidateUserIntegrationCache(userId);
  invalidateUserStorageCache(userId);
  return row;
}

export async function objectKeyPrefixForUser(userId: string) {
  const cos = await resolveCosConfig(userId);
  if (cos) return cos.prefix.replace(/^\/+|\/+$/g, "");
  return (process.env.COS_PREFIX ?? "vts").replace(/^\/+|\/+$/g, "");
}

export async function buildObjectKeyForUser(userId: string, parts: string[]) {
  const prefix = await objectKeyPrefixForUser(userId);
  return [prefix, ...parts].filter(Boolean).join("/");
}
