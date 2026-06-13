"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import { Toaster } from "sonner";
import { SessionSync } from "@/components/session-sync";
import { ThemeProvider, useTheme } from "@/components/theme-provider";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster position="top-right" richColors duration={4000} theme={resolvedTheme} />;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <SessionProvider refetchOnWindowFocus>
      <ThemeProvider>
        <QueryClientProvider client={client}>
          <SessionSync />
          {children}
        </QueryClientProvider>
        <ThemedToaster />
      </ThemeProvider>
    </SessionProvider>
  );
}
