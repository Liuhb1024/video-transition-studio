"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";

export function SessionSync() {
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | undefined>();

  useEffect(() => {
    const userId = session?.user?.id;

    if (previousUserId.current && previousUserId.current !== userId) {
      queryClient.clear();
    }

    previousUserId.current = userId;

    if (status === "authenticated" && userId) {
      void queryClient.invalidateQueries({ queryKey: ["projects", userId] });
    }
  }, [queryClient, session?.user?.id, status]);

  return null;
}
