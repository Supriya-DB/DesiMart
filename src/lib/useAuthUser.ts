"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type AuthUser = { name: string } | null;

type AuthState =
  | { status: "loading" }
  | { status: "ready"; user: AuthUser };

export function useAuthUser() {
  const pathname = usePathname();
  const [state, setState] = useState<AuthState>({ status: "loading" });

  // Re-check whenever the user navigates (covers login and logout redirects)
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/auth/me", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        setState({ status: "ready", user: data?.user ?? null });
      })
      .catch((error) => {
        if (error?.name !== "AbortError") {
          setState({ status: "ready", user: null });
        }
      });

    return () => controller.abort();
  }, [pathname]);

  const clearUser = () => setState({ status: "ready", user: null });

  return {
    isLoading: state.status === "loading",
    user: state.status === "ready" ? state.user : null,
    clearUser,
  };
}