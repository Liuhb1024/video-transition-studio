import { prisma } from "@/lib/prisma";
import { TemplateDetailView } from "@/features/templates/templates-gallery";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function TemplateDetailPage({ params }: { params: { id: string } }) {
  const template = await prisma.transitionTemplate.findUnique({ where: { id: params.id } });
  if (!template) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">未找到该模板。</p>
        <Link href="/templates" className="text-sm text-primary hover:underline">
          返回模板库
        </Link>
      </div>
    );
  }

  return <TemplateDetailView template={template} />;
}
