import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { CanvasWorkspace } from "@/features/canvas/canvas-workspace";

export default async function ProjectCanvasPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  return <CanvasWorkspace projectId={params.id} userName={session.user.name} userEmail={session.user.email} />;
}
