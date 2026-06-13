"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Cloud, KeyRound, Loader2, Shield, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/layout/page-header";
import { modelTypeLabel } from "@/lib/i18n/labels";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type ModelConfig = {
  id: string;
  name: string;
  slug: string;
  type: string;
  modelId: string;
  description?: string | null;
  pricingPerSecond?: number | null;
  pricingPerGen?: number | null;
  currency: string;
  defaultParams: unknown;
  callCount: number;
  successCount: number;
  failureCount: number;
};

type IntegrationView = {
  dmx: { configured: boolean; baseUrl: string; maskedKey: string | null };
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

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export function ModelSettingsClient() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"integrations" | "overview" | "models">("integrations");
  const [dmxApiKey, setDmxApiKey] = useState("");
  const [dmxBaseUrl, setDmxBaseUrl] = useState("");
  const [useOwnCos, setUseOwnCos] = useState(false);
  const [cosSecretId, setCosSecretId] = useState("");
  const [cosSecretKey, setCosSecretKey] = useState("");
  const [cosBucket, setCosBucket] = useState("");
  const [cosRegion, setCosRegion] = useState("ap-guangzhou");
  const [cosPrefix, setCosPrefix] = useState("vts");
  const [cosCdnDomain, setCosCdnDomain] = useState("");

  const modelsQuery = useQuery({ queryKey: ["models"], queryFn: () => api<{ models: ModelConfig[] }>("/api/models") });
  const integrationQuery = useQuery({
    queryKey: ["integrations"],
    queryFn: () => api<{ integration: IntegrationView }>("/api/settings/integrations")
  });

  useEffect(() => {
    const integration = integrationQuery.data?.integration;
    if (!integration) return;
    setDmxBaseUrl(integration.dmx.baseUrl);
    setUseOwnCos(integration.cos.enabled);
    setCosBucket(integration.cos.bucket ?? "");
    setCosRegion(integration.cos.region);
    setCosPrefix(integration.cos.prefix ?? "vts");
    setCosCdnDomain(integration.cos.cdnDomain ?? "");
  }, [integrationQuery.data]);

  const saveIntegration = useMutation({
    mutationFn: () =>
      api<{ integration: IntegrationView }>("/api/settings/integrations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dmxApiKey: dmxApiKey || undefined,
          dmxBaseUrl: dmxBaseUrl || null,
          useOwnCos,
          cosSecretId: cosSecretId || undefined,
          cosSecretKey: cosSecretKey || undefined,
          cosBucket: cosBucket || null,
          cosRegion: cosRegion || null,
          cosPrefix: cosPrefix || null,
          cosCdnDomain: cosCdnDomain || null
        })
      }),
    onSuccess: () => {
      setDmxApiKey("");
      setCosSecretId("");
      setCosSecretKey("");
      void queryClient.invalidateQueries({ queryKey: ["integrations"] });
      showToast.success("接入配置已保存");
    },
    onError: (error) => showToast.error(error instanceof Error ? error.message : "保存失败")
  });

  const testDmx = useMutation({
    mutationFn: () =>
      api<{ ok: boolean; text: string }>("/api/settings/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-dmx" })
      })
  });

  const testCos = useMutation({
    mutationFn: () =>
      api<{ ok: boolean; text: string }>("/api/settings/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-cos" })
      })
  });

  const grouped = (modelsQuery.data?.models ?? []).reduce<Record<string, ModelConfig[]>>((acc, model) => {
    acc[model.type] ??= [];
    acc[model.type].push(model);
    return acc;
  }, {});

  const integration = integrationQuery.data?.integration;

  return (
    <div className="space-y-6">
      <PageHeader
        title="模型设置"
        description="配置你自己的 DMXAPI Key 与腾讯云 COS，生成与素材将走你的账号资源。"
      />

      <div className="inline-flex flex-wrap rounded-lg border border-border/60 bg-muted/30 p-1">
        {[
          { key: "integrations" as const, label: "接入配置" },
          { key: "overview" as const, label: "概览" },
          { key: "models" as const, label: "模型" }
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "rounded-md px-4 py-2 text-sm transition-colors",
              tab === item.key ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "integrations" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-border/60 bg-card/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <KeyRound className="h-4 w-4 text-primary" />
                DMXAPI
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                填入你的 DMXAPI Key 后，视频生成、VLM 分析、Prompt 优化均走你的账号。
                {integration?.dmx.configured ? (
                  <span className="mt-1 block text-emerald-600 dark:text-emerald-400">
                    已配置：{integration.dmx.maskedKey}
                  </span>
                ) : (
                  <span className="mt-1 block">未配置时将使用平台环境变量（如有）。</span>
                )}
              </p>
              <div className="space-y-2">
                <Label htmlFor="dmx-key">API Key</Label>
                <Input
                  id="dmx-key"
                  type="password"
                  placeholder={integration?.dmx.configured ? "留空则不修改" : "sk-..."}
                  value={dmxApiKey}
                  onChange={(e) => setDmxApiKey(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dmx-base">Base URL（可选）</Label>
                <Input id="dmx-base" value={dmxBaseUrl} onChange={(e) => setDmxBaseUrl(e.target.value)} placeholder="https://www.dmxapi.cn/v1" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => testDmx.mutate()} disabled={testDmx.isPending}>
                  {testDmx.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  测试 DMX
                </Button>
              </div>
              {testDmx.data && <p className="text-sm text-emerald-600 dark:text-emerald-400">连接正常：{testDmx.data.text}</p>}
              {testDmx.error && <p className="text-sm text-destructive">{String(testDmx.error.message)}</p>}
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Cloud className="h-4 w-4 text-primary" />
                腾讯云 COS
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={useOwnCos} onChange={(e) => setUseOwnCos(e.target.checked)} className="rounded border-border" />
                使用我的 COS 存储素材与生成结果
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label>SecretId</Label>
                  <Input
                    type="password"
                    placeholder={integration?.cos.maskedSecretId ?? "AKID..."}
                    value={cosSecretId}
                    onChange={(e) => setCosSecretId(e.target.value)}
                    disabled={!useOwnCos}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>SecretKey</Label>
                  <Input
                    type="password"
                    placeholder={integration?.cos.hasSecretKey ? "留空则不修改" : "SecretKey"}
                    value={cosSecretKey}
                    onChange={(e) => setCosSecretKey(e.target.value)}
                    disabled={!useOwnCos}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Bucket</Label>
                  <Input value={cosBucket} onChange={(e) => setCosBucket(e.target.value)} disabled={!useOwnCos} />
                </div>
                <div className="space-y-2">
                  <Label>Region</Label>
                  <Input value={cosRegion} onChange={(e) => setCosRegion(e.target.value)} disabled={!useOwnCos} />
                </div>
                <div className="space-y-2">
                  <Label>Prefix</Label>
                  <Input value={cosPrefix} onChange={(e) => setCosPrefix(e.target.value)} disabled={!useOwnCos} />
                </div>
                <div className="space-y-2">
                  <Label>CDN 域名（可选）</Label>
                  <Input value={cosCdnDomain} onChange={(e) => setCosCdnDomain(e.target.value)} disabled={!useOwnCos} placeholder="cdn.example.com" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => testCos.mutate()} disabled={!useOwnCos || testCos.isPending}>
                  {testCos.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  测试 COS
                </Button>
              </div>
              {testCos.data && <p className="text-sm text-emerald-600 dark:text-emerald-400">{testCos.data.text}</p>}
              {testCos.error && <p className="text-sm text-destructive">{String(testCos.error.message)}</p>}
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <Button onClick={() => saveIntegration.mutate()} disabled={saveIntegration.isPending} className="shimmer-button">
              {saveIntegration.isPending ? "保存中…" : "保存接入配置"}
            </Button>
          </div>
        </div>
      ) : null}

      {tab === "overview" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-border/60 bg-card/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4 text-primary" />
                连接状态
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>DMX：{integration?.dmx.configured ? `已配置 ${integration.dmx.maskedKey}` : "使用平台默认"}</p>
              <p>COS：{integration?.cos.enabled ? `已启用 ${integration.cos.bucket}` : "使用平台默认存储"}</p>
              <Button variant="outline" size="sm" onClick={() => setTab("integrations")}>
                去配置
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-primary" />
                创作提示
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Prompt 库在画布左侧栏（转场库 + I2V 库）。</p>
              <p>素材按账号隔离；启用自有 COS 后，新上传与生成结果写入你的 Bucket。</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {tab === "models" ? (
        <div className="space-y-8">
          {Object.entries(grouped).map(([type, models]) => (
            <section key={type} className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{modelTypeLabel(type)}</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {models.map((model) => {
                  const successRate = model.callCount ? Math.round((model.successCount / model.callCount) * 100) : 0;
                  return (
                    <Card key={model.id} className="border-border/60 bg-card/80">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">{model.name}</CardTitle>
                        <p className="text-xs text-muted-foreground">{model.slug}</p>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm text-muted-foreground">
                        <p>{model.description}</p>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="rounded-md bg-muted px-2 py-1">
                            {model.pricingPerSecond
                              ? `${model.currency} ${model.pricingPerSecond}/秒`
                              : model.pricingPerGen
                                ? `${model.currency} ${model.pricingPerGen}/次`
                                : "按量计费"}
                          </span>
                          <span className="rounded-md bg-muted px-2 py-1">调用 {model.callCount}</span>
                          <span className="rounded-md bg-muted px-2 py-1">成功率 {successRate}%</span>
                        </div>
                        <details>
                          <summary className="flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                            技术参数 <ChevronDown className="h-3.5 w-3.5" />
                          </summary>
                          <pre className="mt-2 overflow-auto rounded-md bg-muted p-3 text-[11px]">{JSON.stringify(model.defaultParams, null, 2)}</pre>
                        </details>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}
