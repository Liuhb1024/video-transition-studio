import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { ProjectsClient } from "@/features/projects/projects-client";
import { authOptions } from "@/lib/auth";
import { getDashboardStats } from "@/lib/dashboard/stats";

export default async function ProjectsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/projects");
  }

  const stats = await getDashboardStats(session.user.id);

  return <ProjectsClient stats={stats} userName={session.user.name} userEmail={session.user.email} />;
}
