import Link from "next/link";
import { AuthForm } from "@/features/auth/auth-form";
import { ThemeToggle } from "@/components/theme-toggle";

type Props = {
  searchParams?: { callbackUrl?: string };
};

export default function LoginPage({ searchParams }: Props) {
  const callbackUrl = searchParams?.callbackUrl && searchParams.callbackUrl.startsWith("/") ? searchParams.callbackUrl : "/projects";

  return (
    <main className="noise-overlay relative grid min-h-screen place-items-center overflow-hidden px-6">
      <div className="surface-grid absolute inset-0 opacity-50" />
      <div className="absolute left-1/4 top-20 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="absolute bottom-20 right-1/4 h-64 w-64 rounded-full bg-accent/15 blur-3xl" />
      <div className="absolute right-6 top-6 z-10">
        <ThemeToggle />
      </div>
      <div className="soft-enter relative w-full max-w-md space-y-4">
        <AuthForm mode="login" callbackUrl={callbackUrl} />
        <p className="text-center text-sm text-muted-foreground">
          还没有账号？<Link className="font-medium text-primary transition-colors hover:text-primary/80" href="/register">注册</Link>
        </p>
      </div>
    </main>
  );
}
