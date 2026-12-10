"use client";

import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWhatsAppSession } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import AppButton from "@/components/buttons/AppButton";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import { BarChart3, MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";

export default function WhatsAppWorkspaceOS({ sessionToken, children }: { sessionToken: string; children: (tenantId: string) => ReactNode }) {
  const pathname = usePathname();
  const query = useQuery({ queryKey: ["whatsapp", "session"], queryFn: async () => requireApiData(await getWhatsAppSession()), enabled: !!sessionToken, retry: false, staleTime: 60_000 });
  const tenantId = query.data?.tenants.find(({ name, slug }) => slug.trim().toLowerCase() === "ailene" || name.trim().toLowerCase() === "ailene")?.id ?? "";

  return <div className="flex h-full min-h-0 flex-col gap-5 p-4 text-gray-900 md:p-6 dark:text-zinc-100">
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-xl font-semibold">WhatsApp {pathname.endsWith("/chat") ? "Chat" : "Analytics"}</h1><p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">Percakapan dan performa layanan WhatsApp Ailene.</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <AppButton href={`/whatsapp/analytics${tenantId ? `?tenant=${encodeURIComponent(tenantId)}` : ""}`} variant={pathname.endsWith("/analytics") ? "primary" : "outline"} size="sm" aria-current={pathname.endsWith("/analytics") ? "page" : undefined}><BarChart3 size={14} />Analytics</AppButton>
        <AppButton href={`/whatsapp/chat${tenantId ? `?tenant=${encodeURIComponent(tenantId)}` : ""}`} variant={pathname.endsWith("/chat") ? "primary" : "outline"} size="sm" aria-current={pathname.endsWith("/chat") ? "page" : undefined}><MessageCircle size={14} />Chat</AppButton>
      </div>
    </header>
    {query.isPending ? <p role="status" className="p-8 text-center text-sm text-gray-500">Memuat workspace WhatsApp…</p> : query.isError ? <WhatsAppErrorOS error={query.error} onRetry={() => void query.refetch()} /> : !tenantId ? <div className="rounded-xl border bg-card-bg p-8 text-center text-sm">Akun WhatsApp bersama belum memiliki akses ke workspace Ailene. Minta administrator menambahkan akses Ailene.</div> : <div key={tenantId} className="min-h-0 flex-1">{children(tenantId)}</div>}
  </div>;
}
