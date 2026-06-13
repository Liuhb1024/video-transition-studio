import Link from "next/link";
import { getServerSession } from "next-auth";
import { ArrowRight, Clapperboard, Layers3, Sparkles, UploadCloud, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LandingNavActions } from "@/components/landing-nav-actions";
import { LandingHero } from "@/components/landing-hero";
import { TemplateCard } from "@/components/layout/template-card";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const highlights = [
  { icon: UploadCloud, title: "画布式工作流", copy: "节点连线驱动生成，转场与 I2V 双模式，状态进度一目了然。" },
  { icon: WandSparkles, title: "441 条 Prompt 资产", copy: "221 转场 + 220 I2V，侧栏分类筛选，一键拖入节点。" },
  { icon: Clapperboard, title: "时间线导出", copy: "批量对比结果，将最佳片段编排进时间线一键导出 MP4。" }
];

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  const [templates, promptCount] = await Promise.all([
    prisma.transitionTemplate.findMany({ orderBy: { category: "asc" }, take: 8 }).catch(() => []),
    prisma.promptAsset.count({ where: { isActive: true } }).catch(() => 441)
  ]);

  const primaryHref = session ? "/projects" : "/register";
  const primaryLabel = session ? "进入工作台" : "免费开始";

  return (
    <main className="noise-overlay relative min-h-screen overflow-hidden">
      <div className="surface-grid absolute inset-0 opacity-50" />
      <div className="absolute left-1/2 top-16 h-80 w-80 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl float-pulse" />
      <div className="absolute right-0 top-1/3 h-64 w-64 rounded-full bg-accent/10 blur-3xl float-pulse" />

      <section className="relative mx-auto max-w-6xl px-6 pb-20 pt-8">
        <nav className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-card/80 shadow-sm">
              <Layers3 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">转场工作台</p>
              <p className="text-[10px] text-muted-foreground">Transition Studio</p>
            </div>
          </Link>
          <LandingNavActions>
            {session ? (
              <Button asChild>
                <Link href="/projects">进入工作台</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost">
                  <Link href="/login">登录</Link>
                </Button>
                <Button asChild className="shimmer-button shadow-lg shadow-primary/20">
                  <Link href="/register">开始创作</Link>
                </Button>
              </>
            )}
          </LandingNavActions>
        </nav>

        <LandingHero promptCount={promptCount} primaryHref={primaryHref} primaryLabel={primaryLabel} />

        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">内置转场模板</h2>
              <p className="mt-1 text-sm text-muted-foreground">8 种专业转场配方，画布内连线即可使用</p>
            </div>
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link href="/templates">
                查看全部 <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {templates.map((template) => (
              <TemplateCard
                key={template.id}
                id={template.id}
                name={template.name}
                category={template.category}
                description={template.description}
                compact
              />
            ))}
          </div>
        </section>

        <section className="mt-16 grid gap-4 md:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="motion-card rounded-xl border border-primary/10 bg-card/75 p-6 backdrop-blur">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-medium">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.copy}</p>
              </div>
            );
          })}
        </section>

        <section className="mt-16 rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-card/80 to-accent/10 p-8 text-center md:p-12">
          <h2 className="text-2xl font-semibold md:text-3xl">准备好做第一条视频了吗？</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            转场双帧或 I2V 单帧，侧栏 Prompt 库 + 画布节点，一条链路从素材到成片。
          </p>
          <Button asChild className="mt-6 shimmer-button h-11 px-8">
            <Link href={primaryHref}>{primaryLabel}</Link>
          </Button>
        </section>
      </section>
    </main>
  );
}
