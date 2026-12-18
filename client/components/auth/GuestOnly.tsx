"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function GuestOnly({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") router.replace("/inbox");
  }, [status, router]);

  // Render the form only when we know there's no session.
  // While "loading", or while redirecting, show a placeholder
  // so a logged-in user never sees a flash of the login form.
  if (status !== "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-neutral-500">
        Loading...
      </div>
    );
  }

  return <>{children}</>;
}