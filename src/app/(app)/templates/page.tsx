import { prisma } from "@/lib/prisma";
import { TemplatesGallery } from "@/features/templates/templates-gallery";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const templates = await prisma.transitionTemplate.findMany({ orderBy: { category: "asc" } }).catch(() => []);
  return <TemplatesGallery templates={templates} />;
}
