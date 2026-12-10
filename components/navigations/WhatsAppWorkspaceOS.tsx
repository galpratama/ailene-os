"use client";

import type { ReactNode } from "react";
import AppButton from "@/components/buttons/AppButton";
import { BarChart3, MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";

export default function WhatsAppWorkspaceOS({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return <div className="flex h-full min-h-0 flex-col gap-5 p-4 text-gray-900 md:p-6 dark:text-zinc-100">
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-xl font-semibold">WhatsApp {pathname.endsWith("/chat") ? "Chat" : "Analytics"}</h1><p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">Percakapan dan performa layanan WhatsApp Ailene.</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <AppButton href="/whatsapp/analytics" variant={pathname.endsWith("/analytics") ? "primary" : "outline"} size="sm" aria-current={pathname.endsWith("/analytics") ? "page" : undefined}><BarChart3 size={14} />Analytics</AppButton>
        <AppButton href="/whatsapp/chat" variant={pathname.endsWith("/chat") ? "primary" : "outline"} size="sm" aria-current={pathname.endsWith("/chat") ? "page" : undefined}><MessageCircle size={14} />Chat</AppButton>
      </div>
    </header>
    <div className="min-h-0 flex-1">{children}</div>
  </div>;
}
