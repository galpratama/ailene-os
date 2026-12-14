"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Bot, MessageCircle, MessagesSquare } from "lucide-react";
import { useSession } from "@/contexts/SessionContext";
import { getWhatsAppWorkspace } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";

const pages = {
  analytics: { title: "WhatsApp Analytics", description: "Volume, kecepatan respons, dan antrean tindak lanjut WhatsApp Ailene." },
  chat: { title: "WhatsApp Chat", description: "Balas pelanggan, pantau mode AI, dan perbarui tahap lead dari satu tempat." },
  agents: { title: "WhatsApp Agents", description: "Prompt, knowledge, dan perilaku asisten first meeting Ailene." },
};

export default function WhatsAppWorkspaceOS({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const session = useSession();
  const current = pathname.endsWith("/agents") ? "agents" : pathname.endsWith("/chat") ? "chat" : "analytics";
  const workspace = useQuery({ queryKey: ["whatsapp", "workspace"], queryFn: async () => requireApiData(await getWhatsAppWorkspace()), staleTime: 60_000 });
  const links = [
    { key: "analytics", href: "/whatsapp/analytics", label: "Analytics", icon: BarChart3 },
    { key: "chat", href: "/whatsapp/chat", label: "Chat", icon: MessageCircle },
    ...(session?.role === "administrator" ? [{ key: "agents", href: "/whatsapp/agents", label: "Agents", icon: Bot }] : []),
  ] as const;

  return <div className="flex h-full min-h-0 flex-col gap-4 p-4 text-gray-900 md:p-6 dark:text-zinc-100">
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-claude text-lime-bright shadow-sm"><MessagesSquare size={19} aria-hidden="true" /></span>
        <div className="min-w-0"><h1 className="text-xl font-semibold leading-tight">{pages[current].title}</h1><p className="mt-0.5 truncate text-sm text-gray-500 dark:text-zinc-400">{pages[current].description}</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {workspace.data && <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card-bg px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-zinc-300" title={workspace.data.has_active_agent ? "Agent AI sedang membalas percakapan mode AI" : "Tidak ada agent AI aktif; semua balasan dikirim manual"}>
          <span aria-hidden="true" className={`size-2 rounded-full ${workspace.data.has_active_agent ? "bg-hijau shadow-[0_0_0_3px] shadow-hijau/25" : "bg-gray-300 dark:bg-zinc-600"}`} />{workspace.data.has_active_agent ? "AI aktif" : "AI nonaktif"}
        </span>}
        <nav aria-label="Menu WhatsApp" className="flex rounded-xl border border-sb-border-soft bg-sb-tab-track-bg p-0.5">
          {links.map(({ key, href, label, icon: Icon }) => <Link key={key} href={href} aria-current={current === key ? "page" : undefined} className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-claude ${current === key ? "bg-sb-tab-active-bg font-semibold text-sb-item-active-text shadow-sm" : "font-medium text-sb-text hover:text-sb-text-strong"}`}><Icon size={14} aria-hidden="true" />{label}</Link>)}
        </nav>
      </div>
    </header>
    <div className="min-h-0 flex-1">{children}</div>
  </div>;
}
