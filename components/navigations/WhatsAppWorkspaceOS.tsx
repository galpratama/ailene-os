"use client";

import type { ReactNode } from "react";
import AppButton from "@/components/buttons/AppButton";
import { BarChart3, Bot, MessageCircle } from "lucide-react";
import { useSession } from "@/contexts/SessionContext";
import { usePathname } from "next/navigation";

export default function WhatsAppWorkspaceOS({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const session = useSession();
  const isAgents = pathname.endsWith("/agents");

  return <div className="flex h-full min-h-0 flex-col gap-5 p-4 text-gray-900 md:p-6 dark:text-zinc-100">
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-xl font-semibold">WhatsApp {isAgents ? "Agents" : pathname.endsWith("/chat") ? "Chat" : "Analytics"}</h1><p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">{isAgents ? "Prompt, knowledge, dan perilaku asisten first meeting Ailene." : "Percakapan dan performa layanan WhatsApp Ailene."}</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <AppButton href="/whatsapp/analytics" variant={pathname.endsWith("/analytics") ? "primary" : "outline"} size="sm" aria-current={pathname.endsWith("/analytics") ? "page" : undefined}><BarChart3 size={14} />Analytics</AppButton>
        <AppButton href="/whatsapp/chat" variant={pathname.endsWith("/chat") ? "primary" : "outline"} size="sm" aria-current={pathname.endsWith("/chat") ? "page" : undefined}><MessageCircle size={14} />Chat</AppButton>
        {session?.role === "administrator" && <AppButton href="/whatsapp/agents" variant={isAgents ? "primary" : "outline"} size="sm" aria-current={isAgents ? "page" : undefined}><Bot size={14} />Agents</AppButton>}
      </div>
    </header>
    <div className="min-h-0 flex-1">{children}</div>
  </div>;
}
