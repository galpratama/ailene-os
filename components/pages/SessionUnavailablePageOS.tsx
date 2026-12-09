"use client";

import AppButton from "@/components/buttons/AppButton";
import { osTypeClassName } from "@/lib/os-fonts";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function SessionUnavailablePageOS() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return <div className={`${osTypeClassName} flex min-h-screen items-center justify-center bg-os-gradient p-6`}>
    <section role="alert" className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-card-bg p-6 text-gray-900 dark:text-zinc-100">
      <h1 className="text-xl font-semibold">OS is temporarily unavailable</h1>
      <p className="text-sm text-gray-500 dark:text-zinc-400">We couldn&apos;t verify your session. Your login cookie is still saved. Please try again in a moment.</p>
      <AppButton type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())}><RefreshCw size={16} />{pending ? "Trying again…" : "Try again"}</AppButton>
    </section>
  </div>;
}
