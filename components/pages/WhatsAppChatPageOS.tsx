"use client";

import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { ApiList } from "@/apis/api";
import { useSearchParams } from "next/navigation";
import type { WhatsAppConversation, WhatsAppChat } from "@/apis/whatsapp";
import { listWhatsAppConversations, listWhatsAppChats, markWhatsAppRead, sendWhatsAppMessage } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast } from "@/lib/toast";
import { whatsappTime, whatsappDate } from "@/lib/whatsapp";
import WhatsAppWorkspaceOS from "@/components/navigations/WhatsAppWorkspaceOS";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppTextArea from "@/components/fields/AppTextArea";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import WhatsAppMessageOS from "@/components/elements/WhatsAppMessageOS";
import WhatsAppMessageStatusOS from "@/components/elements/WhatsAppMessageStatusOS";
import WhatsAppLeadOS from "@/components/elements/WhatsAppLeadOS";
import { ArrowLeft, MessageCircle, RefreshCw, Search, Send, X } from "lucide-react";

function unique<T extends { id: string }>(items: T[]) { return [...new Map(items.map((item) => [item.id, item])).values()]; }

export default function WhatsAppChatPageOS({ sessionToken }: { sessionToken: string }) {
  return <WhatsAppWorkspaceOS><Inbox tenantId="ailene" enabled={!!sessionToken} /></WhatsAppWorkspaceOS>;
}

function Inbox({ tenantId, enabled }: { tenantId: string; enabled: boolean }) {
  const params = useSearchParams();
  const client = useQueryClient();
  const [input, setInput] = useState(params.get("search") ?? "");
  const [search, setSearch] = useState(input);
  const [selection, setSelection] = useState<WhatsAppConversation | null>(null);
  const [deepLinkDismissed, setDeepLinkDismissed] = useState(false);
  const linkedConversationId = params.get("conversation");
  const keyword = search || (!deepLinkDismissed ? linkedConversationId ?? "" : "");
  useEffect(() => { const timer = setTimeout(() => setSearch(input), 300); return () => clearTimeout(timer); }, [input]);
  const list = useInfiniteQuery({
    queryKey: ["whatsapp", "conversations", tenantId, keyword],
    queryFn: async ({ pageParam }) => requireApiData(await listWhatsAppConversations(pageParam, keyword)),
    initialPageParam: 1,
    getNextPageParam: (last) => last.metapaging.current_page < last.metapaging.total_page ? last.metapaging.current_page + 1 : undefined,
    enabled, refetchInterval: 10_000, refetchIntervalInBackground: false,
  });
  const conversations = unique(list.data?.pages.flatMap((page) => page.list) ?? []);
  const selectedId = selection?.id || (!deepLinkDismissed ? linkedConversationId : null);
  const selected = conversations.find(({ id }) => id === selectedId) ?? selection;
  const read = useMutation({ mutationFn: async (id: string) => requireApiData(await markWhatsAppRead(id)), onError: (error) => showErrorToast(error), onSuccess: () => void client.invalidateQueries({ queryKey: ["whatsapp", "conversations", tenantId] }) });
  const lastIncoming = selected ? `${selected.id}:${selected.last_message_at}:${selected.unread_count}` : "";
  const readAttempt = useRef("");
  const markRead = read.mutate;
  useEffect(() => {
    if (!selected || !selected.unread_count || readAttempt.current === lastIncoming) return;
    readAttempt.current = lastIncoming;
    markRead(selected.id);
  }, [lastIncoming, selected, markRead]);

  return <div className="flex h-full min-h-100 flex-col overflow-hidden rounded-2xl border bg-card-bg">
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line-soft px-4 py-2 text-xs text-gray-500 dark:text-zinc-400"><span>Pesan dan status diperbarui setiap 10 detik</span><AppButton variant="secondary" size="iconSm" aria-label="Refresh percakapan" disabled={list.isFetching} onClick={() => { void list.refetch(); void client.invalidateQueries({ queryKey: ["whatsapp", "chats"] }); }}><RefreshCw size={13} /></AppButton></div>
    <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside aria-label="Daftar percakapan" className={`${selected ? "hidden lg:flex" : "flex"} min-h-0 flex-col border-line lg:border-r`}>
        <div className="border-b border-line-soft p-3"><AppInput inputId="wa-search" icon={<Search size={15} />} placeholder="Cari nama, nomor, atau pesan" aria-label="Cari percakapan" value={input} onChange={(event) => setInput(event.target.value)} /></div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {list.isPending ? <p role="status" className="p-6 text-center text-sm text-gray-500">Memuat percakapan…</p> : <>
            {conversations.map((conversation) => <AppButton key={conversation.id} variant="row" size="bare" className={`flex w-full items-start gap-3 border-b border-line-soft p-4 text-left ${selected?.id === conversation.id ? "bg-claude/10 dark:bg-zinc-800" : ""}`} aria-pressed={selected?.id === conversation.id} onClick={() => { setSelection(conversation); setDeepLinkDismissed(true); }}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100 font-heading text-sm dark:bg-zinc-800">{(conversation.full_name || conversation.phone_number).slice(0, 2).toUpperCase()}</span>
              <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><span className="truncate text-sm font-medium">{conversation.full_name || conversation.phone_number}</span><span className="shrink-0 text-[10px] text-gray-500 dark:text-zinc-400">{whatsappTime(conversation.last_message_at)}</span></span><span className="mt-1 flex items-center gap-1 text-xs text-gray-500 dark:text-zinc-400">{conversation.last_message_direction === "outbound" && <WhatsAppMessageStatusOS status={conversation.last_message_status} />}<span className="truncate">{conversation.last_message || (conversation.last_message_type ? `[${conversation.last_message_type}]` : "Belum ada pesan")}</span></span>{conversation.unread_count > 0 && <span className="mt-1 block text-xs font-semibold text-claude dark:text-lime-bright">{conversation.unread_count} belum dibaca</span>}</span>
            </AppButton>)}
            {!conversations.length && !list.isError && <p className="p-6 text-center text-sm text-gray-500">{search ? "Tidak ada percakapan yang cocok." : "Belum ada percakapan."}</p>}
          </>}
          {list.isError && <div className="p-3"><WhatsAppErrorOS error={list.error} onRetry={() => void list.refetch()} /></div>}
          {list.hasNextPage && <div className="p-3 text-center"><AppButton variant="outline" size="sm" disabled={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}>{list.isFetchingNextPage ? "Memuat…" : "Muat percakapan lainnya"}</AppButton></div>}
          {read.isError && selected && <div className="p-3"><WhatsAppErrorOS error={read.error} onRetry={() => markRead(selected.id)} /></div>}
        </div>
      </aside>
      <section aria-label="Isi percakapan" className={`${selected ? "flex" : "hidden lg:flex"} min-h-0 min-w-0 flex-col`}>
        {selected ? <ChatWindow key={selected.id} tenantId={tenantId} conversation={selected} enabled={enabled} hasActiveAgent={list.data?.pages[0].metapaging.has_active_agent ?? false} onBack={() => { setSelection(null); setDeepLinkDismissed(true); }} /> : <div className="m-auto max-w-xs space-y-3 p-6 text-center text-sm text-gray-500 dark:text-zinc-400"><MessageCircle size={36} className="mx-auto" /><p>Pilih percakapan untuk membaca dan membalas pesan.</p>{selectedId && !list.isPending && <p className="text-xs">Percakapan belum ditemukan. Coba cari nomor kontak atau muat percakapan lainnya.</p>}</div>}
      </section>
    </div>
  </div>;
}

function ChatWindow({ tenantId, conversation, hasActiveAgent, enabled, onBack }: { tenantId: string; conversation: WhatsAppConversation; hasActiveAgent: boolean; enabled: boolean; onBack: () => void }) {
  const client = useQueryClient();
  const scroller = useRef<HTMLDivElement>(null);
  const anchor = useRef<{ height: number; top: number } | null>(null);
  const initialScroll = useRef(true);
  const nearBottom = useRef(true);
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState<WhatsAppChat | null>(null);
  const [sendError, setSendError] = useState("");
  const messages = useInfiniteQuery({
    queryKey: ["whatsapp", "chats", conversation.id],
    queryFn: async ({ pageParam }) => requireApiData(await listWhatsAppChats(conversation.id, pageParam)), initialPageParam: 1,
    getNextPageParam: (last) => last.metapaging.current_page < last.metapaging.total_page ? last.metapaging.current_page + 1 : undefined,
    enabled, refetchInterval: 10_000, refetchIntervalInBackground: false,
  });
  const chats = unique(messages.data?.pages.flatMap((page) => page.list) ?? []).sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  const revision = messages.dataUpdatedAt;
  useEffect(() => {
    const element = scroller.current;
    if (!element || !revision) return;
    if (anchor.current) { element.scrollTop = element.scrollHeight - anchor.current.height + anchor.current.top; anchor.current = null; }
    else if (initialScroll.current || nearBottom.current) { element.scrollTop = element.scrollHeight; initialScroll.current = false; }
  }, [revision]);
  const send = useMutation({ mutationFn: async ({ message, replyId }: { message: string; replyId?: string }) => requireApiData(await sendWhatsAppMessage(conversation.id, message, replyId)), onError: (error) => { setSendError(error.message); showErrorToast(error); void client.invalidateQueries({ queryKey: ["whatsapp", "lead", conversation.id] }); }, onSuccess: (chat) => {
    setDraft(""); setReply(null); setSendError(""); nearBottom.current = true;
    client.setQueryData<InfiniteData<ApiList<WhatsAppChat>>>(["whatsapp", "chats", conversation.id], (current) => current ? { ...current, pages: current.pages.map((page, index) => index === 0 ? { ...page, list: [chat, ...page.list.filter(({ id }) => id !== chat.id)] } : page) } : current);
    void client.invalidateQueries({ queryKey: ["whatsapp", "chats", conversation.id] }); void client.invalidateQueries({ queryKey: ["whatsapp", "conversations", tenantId] }); void client.invalidateQueries({ queryKey: ["whatsapp", "lead", conversation.id] }); void client.invalidateQueries({ queryKey: ["whatsapp", "unanswered"] });
    void client.invalidateQueries({ queryKey: ["whatsapp", "analytics"] });
  } });
  function submit() { if (!draft.trim() || draft.length > 4096 || send.isPending || conversation.window_expired) return; setSendError(""); send.mutate({ message: draft.trim(), replyId: reply?.id }); }

  return <>
    <header className="flex shrink-0 items-center gap-3 border-b border-line-soft px-4 py-3"><AppButton variant="secondary" size="icon" aria-label="Kembali ke daftar chat" className="lg:hidden" onClick={onBack}><ArrowLeft size={17} /></AppButton><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{conversation.full_name || conversation.phone_number}</h2><p className="text-xs text-gray-500 dark:text-zinc-400">+{conversation.phone_number.replace(/^\+/, "")}</p></div></header>
    <div className="max-h-[40%] shrink-0 overflow-auto"><WhatsAppLeadOS tenantId={tenantId} conversationId={conversation.id} hasActiveAgent={hasActiveAgent} /></div>
    <div ref={scroller} role="log" aria-label="Pesan WhatsApp" className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-gray-50/60 p-4 dark:bg-zinc-900/40" onScroll={(event) => { const element = event.currentTarget; nearBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 100; }}>
      {messages.hasNextPage && <div className="text-center"><AppButton variant="outline" size="sm" disabled={messages.isFetching} onClick={() => { const element = scroller.current; if (element) anchor.current = { height: element.scrollHeight, top: element.scrollTop }; void messages.fetchNextPage().then((result) => { if (result.isError) anchor.current = null; }); }}>{messages.isFetchingNextPage ? "Memuat…" : "Muat pesan sebelumnya"}</AppButton></div>}
      {messages.isPending && <p role="status" className="text-center text-sm text-gray-500">Memuat pesan…</p>}
      {messages.isError && <WhatsAppErrorOS error={messages.error} onRetry={() => void messages.refetch()} />}
      {!messages.isPending && !messages.isError && !chats.length && <p className="text-center text-sm text-gray-500">Belum ada pesan.</p>}
      {chats.map((chat, index) => <div key={chat.id}>{(index === 0 || whatsappDate(chat.created_at) !== whatsappDate(chats[index - 1].created_at)) && <p className="py-3 text-center text-xs text-gray-500 dark:text-zinc-400">{new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric" }).format(new Date(chat.created_at))}</p>}<WhatsAppMessageOS chat={chat} quoted={chat.reply_to_id ? chats.find((message) => message.id === chat.reply_to_id || message.wam_id === chat.reply_to_id) : undefined} onReply={() => setReply(chat)} /></div>)}
    </div>
    <form className="shrink-0 space-y-2 border-t border-line p-3" onSubmit={(event) => { event.preventDefault(); submit(); }}>
      {reply && <div className="flex items-center justify-between gap-2 rounded-lg border-l-2 border-claude bg-gray-50 p-2 text-xs dark:bg-zinc-800"><div className="min-w-0"><p className="font-medium">Membalas pesan</p><p className="truncate text-gray-500 dark:text-zinc-400">{reply.message || `[${reply.type}]`}</p></div><AppButton type="button" variant="secondary" size="iconSm" onClick={() => setReply(null)} aria-label="Batalkan balasan"><X size={13} /></AppButton></div>}
      {conversation.window_expired && <p role="status" className="text-xs text-gray-500 dark:text-zinc-400">Jendela balasan 24 jam telah berakhir. Tunggu pesan baru dari kontak untuk mengirim balasan teks.</p>}
      <div className="flex items-end gap-2"><div className="min-w-0 flex-1"><AppTextArea textAreaId="wa-message" aria-label="Tulis pesan" placeholder="Tulis pesan…" rows={2} characterLength={4096} value={draft} disabled={send.isPending || conversation.window_expired} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); submit(); } }} /></div><AppButton type="submit" size="icon" disabled={!draft.trim() || send.isPending || conversation.window_expired} aria-label={send.isPending ? "Mengirim pesan" : "Kirim pesan"}><Send size={16} /></AppButton></div>
      {sendError && <p role="alert" className="text-xs text-merah">{sendError} Pesan belum terkirim; teks tetap tersimpan di kolom pesan.</p>}
      <p className="text-[10px] text-gray-500 dark:text-zinc-400">Enter untuk mengirim · Shift+Enter untuk baris baru · Balasan manual mengalihkan percakapan ke mode manual.</p>
    </form>
  </>;
}
