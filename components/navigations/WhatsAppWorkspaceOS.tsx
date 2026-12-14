"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MessagesSquare } from "lucide-react";
import { getWhatsAppWorkspace } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";

const pages = {
  analytics: { title: "WhatsApp Analytics", description: "Volume, kecepatan respons, dan antrean tindak lanjut WhatsApp Ailene." },
  chat: { title: "WhatsApp Chat", description: "Balas pelanggan, pantau mode AI, dan perbarui tahap lead dari satu tempat." },
  agents: { title: "WhatsApp Agents", description: "Prompt, knowledge, dan perilaku asisten first meeting Ailene." },
};

export default function WhatsAppWorkspaceOS({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const current = pathname.endsWith("/agents") ? "agents" : pathname.endsWith("/chat") ? "chat" : "analytics";
  const workspace = useQuery({ queryKey: ["whatsapp", "workspace"], queryFn: async () => requireApiData(await getWhatsAppWorkspace()), staleTime: 60_000 });

  return <div className="flex h-full min-h-0 flex-col gap-4 p-4 text-gray-900 md:p-6 dark:text-zinc-100">
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-claude text-lime-bright shadow-sm"><MessagesSquare size={19} aria-hidden="true" /></span>
        <div className="min-w-0"><h1 className="text-xl font-semibold leading-tight">{pages[current].title}</h1><p className="mt-0.5 truncate text-sm text-gray-500 dark:text-zinc-400">{pages[current].description}</p></div>
      </div>
      <div className="flex items-center gap-3">
        {workspace.data && <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card-bg px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-zinc-300" title={workspace.data.has_active_agent ? "Agent AI sedang membalas percakapan mode AI" : "Tidak ada agent AI aktif; semua balasan dikirim manual"}>
          <span aria-hidden="true" className={`size-2 rounded-full ${workspace.data.has_active_agent ? "bg-hijau shadow-[0_0_0_3px] shadow-hijau/25" : "bg-gray-300 dark:bg-zinc-600"}`} />{workspace.data.has_active_agent ? "AI aktif" : "AI nonaktif"}
        </span>}
      </div>
    </header>
    <div className="min-h-0 flex-1">{children}</div>
  </div>;
}
