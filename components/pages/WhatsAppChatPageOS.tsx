"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { ApiList } from "@/apis/api";
import { useSearchParams } from "next/navigation";
import type { WhatsAppConversation, WhatsAppChat } from "@/apis/whatsapp";
import { listWhatsAppConversations, listWhatsAppChats, markWhatsAppRead, sendWhatsAppMessage } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast } from "@/lib/toast";
import { whatsappTime, whatsappDate } from "@/lib/whatsapp";
import { useWhatsAppLead } from "@/hooks/useWhatsAppLead";
import WhatsAppWorkspaceOS from "@/components/navigations/WhatsAppWorkspaceOS";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import WhatsAppAvatarOS from "@/components/elements/WhatsAppAvatarOS";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import WhatsAppMessageOS from "@/components/elements/WhatsAppMessageOS";
import WhatsAppMessageStatusOS from "@/components/elements/WhatsAppMessageStatusOS";
import WhatsAppLeadOS from "@/components/elements/WhatsAppLeadOS";
import WhatsAppModeLabelOS from "@/components/labels/WhatsAppModeLabelOS";
import { ArrowDown, ArrowLeft, Clock3, Loader2, MessagesSquare, PanelRight, RefreshCw, Reply, Search, SendHorizontal, X } from "lucide-react";

const MESSAGE_LIMIT = 4096;
const GROUP_GAP_MS = 5 * 60_000;
const WIDE_QUERY = "(min-width: 96rem)";

function unique<T extends { id: string }>(items: T[]) { return [...new Map(items.map((item) => [item.id, item])).values()]; }
function dayLabel(value: string) {
  const day = whatsappDate(value);
  const now = new Date();
  if (day === whatsappDate(now.toISOString())) return "Hari ini";
  if (day === whatsappDate(new Date(now.getTime() - 86_400_000).toISOString())) return "Kemarin";
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}
function listTime(value: string | null) {
  if (!value) return "";
  const day = whatsappDate(value);
  if (day === whatsappDate(new Date().toISOString())) return whatsappTime(value);
  if (day === whatsappDate(new Date(Date.now() - 86_400_000).toISOString())) return "Kemarin";
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" }).format(new Date(value));
}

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
  const unreadCount = conversations.filter(({ unread_count }) => unread_count > 0).length;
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

  return <div className="relative flex h-full min-h-120 overflow-hidden rounded-2xl border border-line bg-card-bg shadow-sm">
    <aside aria-label="Daftar percakapan" className={`${selected ? "hidden lg:flex" : "flex"} w-full min-h-0 shrink-0 flex-col border-line lg:w-80 lg:border-r 2xl:w-88`}>
      <div className="shrink-0 space-y-3 border-b border-line-soft p-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2"><h2 className="font-heading text-base font-semibold">Percakapan</h2>{unreadCount > 0 && <span className="rounded-full bg-claude px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">{unreadCount}</span>}</div>
          <div className="flex items-center gap-1">
            <span className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-zinc-400" title="Pesan dan status diperbarui setiap 10 detik"><span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-hijau motion-reduce:animate-none" />Live</span>
            <AppButton variant="secondary" size="iconSm" aria-label="Refresh percakapan" title="Refresh percakapan" disabled={list.isFetching} onClick={() => { void list.refetch(); void client.invalidateQueries({ queryKey: ["whatsapp", "chats"] }); }}><RefreshCw size={13} className={list.isFetching ? "animate-spin motion-reduce:animate-none" : undefined} /></AppButton>
          </div>
        </div>
        <AppInput inputId="wa-search" type="search" icon={<Search size={15} />} placeholder="Cari nama, nomor, atau pesan" aria-label="Cari percakapan" value={input} onChange={(event) => setInput(event.target.value)} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {list.isPending ? <ConversationSkeleton /> : <ul className="space-y-0.5">
          {conversations.map((conversation) => <li key={conversation.id}><ConversationRow conversation={conversation} active={selected?.id === conversation.id} onSelect={() => { setSelection(conversation); setDeepLinkDismissed(true); }} /></li>)}
        </ul>}
        {!list.isPending && !conversations.length && !list.isError && <div className="px-6 py-12 text-center"><Search size={22} className="mx-auto text-gray-300 dark:text-zinc-600" aria-hidden="true" /><p className="mt-2 text-sm font-medium">{search ? "Tidak ada yang cocok" : "Belum ada percakapan"}</p><p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">{search ? "Coba kata kunci lain, nama, atau nomor WhatsApp." : "Percakapan muncul saat kontak mengirim pesan."}</p></div>}
        {list.isError && <div className="p-1"><WhatsAppErrorOS error={list.error} onRetry={() => void list.refetch()} /></div>}
        {list.hasNextPage && <div className="p-2 text-center"><AppButton variant="outline" size="sm" disabled={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}>{list.isFetchingNextPage && <Loader2 size={13} className="animate-spin" />}{list.isFetchingNextPage ? "Memuat…" : "Muat percakapan lainnya"}</AppButton></div>}
        {read.isError && selected && <div className="p-1"><WhatsAppErrorOS error={read.error} onRetry={() => markRead(selected.id)} /></div>}
      </div>
    </aside>
    {selected ? <ChatWindow key={selected.id} tenantId={tenantId} conversation={selected} enabled={enabled} hasActiveAgent={list.data?.pages[0].metapaging.has_active_agent ?? false} onBack={() => { setSelection(null); setDeepLinkDismissed(true); }} /> : <section aria-label="Isi percakapan" className="hidden min-w-0 flex-1 items-center justify-center bg-dashboard-bg/60 p-6 lg:flex dark:bg-background/40">
      <div className="max-w-sm text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-claude/10 text-claude dark:bg-claude/20 dark:text-lime-bright"><MessagesSquare size={28} aria-hidden="true" /></span>
        <h2 className="mt-4 font-heading text-lg font-semibold">Pilih percakapan</h2>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-zinc-400">Buka chat dari daftar untuk membaca riwayat, membalas pelanggan, dan memperbarui tahap lead.</p>
        {unreadCount > 0 && <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-card-bg px-3 py-1.5 text-xs font-medium shadow-sm"><span aria-hidden="true" className="size-1.5 rounded-full bg-claude dark:bg-lime-bright" />{unreadCount} percakapan belum dibaca</p>}
        {selectedId && !list.isPending && <p className="mt-3 text-xs text-gray-500 dark:text-zinc-400">Percakapan dari tautan belum ditemukan. Cari nomor kontaknya atau muat percakapan lainnya.</p>}
      </div>
    </section>}
  </div>;
}

function ConversationRow({ conversation, active, onSelect }: { conversation: WhatsAppConversation; active: boolean; onSelect: () => void }) {
  const name = conversation.full_name || conversation.phone_number;
  const unread = conversation.unread_count > 0;
  return <AppButton variant="row" size="bare" aria-pressed={active} onClick={onSelect} className={`relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-claude ${active ? "bg-claude/8 hover:bg-claude/10 dark:bg-white/6 dark:hover:bg-white/8" : ""}`}>
    {active && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-0.75 rounded-full bg-claude dark:bg-lime-bright" />}
    <WhatsAppAvatarOS name={name} size="md" />
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline justify-between gap-2"><span className={`truncate text-sm ${unread ? "font-semibold text-gray-900 dark:text-zinc-50" : "font-medium text-gray-800 dark:text-zinc-200"}`}>{name}</span><span className={`shrink-0 text-[11px] tabular-nums ${unread ? "font-semibold text-claude dark:text-lime-bright" : "text-gray-400 dark:text-zinc-500"}`}>{listTime(conversation.last_message_at)}</span></span>
      <span className="mt-0.5 flex items-center gap-1.5"><span className={`flex min-w-0 flex-1 items-center gap-1 text-xs ${unread ? "text-gray-700 dark:text-zinc-300" : "text-gray-500 dark:text-zinc-400"}`}>{conversation.last_message_direction === "outbound" && <WhatsAppMessageStatusOS status={conversation.last_message_status} />}<span className="truncate">{conversation.last_message || (conversation.last_message_type ? `[${conversation.last_message_type}]` : "Belum ada pesan")}</span></span>{unread && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-claude px-1.5 text-[11px] font-semibold tabular-nums text-white" aria-label={`${conversation.unread_count} belum dibaca`}>{conversation.unread_count > 99 ? "99+" : conversation.unread_count}</span>}</span>
    </span>
  </AppButton>;
}

function ConversationSkeleton() {
  return <div role="status" aria-label="Memuat percakapan" className="space-y-1 animate-pulse motion-reduce:animate-none">{[72, 56, 80, 64, 48, 70, 60].map((width, index) => <div key={index} className="flex items-center gap-3 px-2.5 py-2.5"><span className="size-11 shrink-0 rounded-full bg-line-soft" /><span className="flex-1 space-y-2"><span className="block h-3 rounded bg-line-soft" style={{ width: `${width}%` }} /><span className="block h-2.5 w-11/12 rounded bg-line-soft" /></span></div>)}</div>;
}

function ChatWindow({ tenantId, conversation, hasActiveAgent, enabled, onBack }: { tenantId: string; conversation: WhatsAppConversation; hasActiveAgent: boolean; enabled: boolean; onBack: () => void }) {
  const client = useQueryClient();
  const scroller = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const anchor = useRef<{ height: number; top: number } | null>(null);
  const initialScroll = useRef(true);
  const nearBottom = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const [info, setInfo] = useState<boolean | null>(null);
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState<WhatsAppChat | null>(null);
  const [sendError, setSendError] = useState("");
  const { lead } = useWhatsAppLead(tenantId, conversation.id);
  const name = conversation.full_name || conversation.phone_number;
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
  useLayoutEffect(() => {
    const element = composer.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
  }, [draft]);
  const send = useMutation({ mutationFn: async ({ message, replyId }: { message: string; replyId?: string }) => requireApiData(await sendWhatsAppMessage(conversation.id, message, replyId)), onError: (error) => { setSendError(error.message); showErrorToast(error); void client.invalidateQueries({ queryKey: ["whatsapp", "lead", conversation.id] }); }, onSuccess: (chat) => {
    setDraft(""); setReply(null); setSendError(""); nearBottom.current = true;
    client.setQueryData<InfiniteData<ApiList<WhatsAppChat>>>(["whatsapp", "chats", conversation.id], (current) => current ? { ...current, pages: current.pages.map((page, index) => index === 0 ? { ...page, list: [chat, ...page.list.filter(({ id }) => id !== chat.id)] } : page) } : current);
    void client.invalidateQueries({ queryKey: ["whatsapp", "chats", conversation.id] }); void client.invalidateQueries({ queryKey: ["whatsapp", "conversations", tenantId] }); void client.invalidateQueries({ queryKey: ["whatsapp", "lead", conversation.id] }); void client.invalidateQueries({ queryKey: ["whatsapp", "unanswered"] });
    void client.invalidateQueries({ queryKey: ["whatsapp", "analytics"] });
  } });
  function submit() { if (!draft.trim() || draft.length > MESSAGE_LIMIT || send.isPending || conversation.window_expired) return; setSendError(""); send.mutate({ message: draft.trim(), replyId: reply?.id }); }
  function jumpToBottom() { const element = scroller.current; if (element) element.scrollTo({ top: element.scrollHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  function toggleInfo() { setInfo((current) => !(current ?? window.matchMedia(WIDE_QUERY).matches)); }
  const infoOpen = info === null ? "hidden 2xl:flex" : info ? "flex" : "hidden";

  return <>
    <section aria-label={`Percakapan dengan ${name}`} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-line-soft px-3 py-2.5 sm:px-4">
        <AppButton variant="secondary" size="icon" aria-label="Kembali ke daftar chat" className="lg:hidden" onClick={onBack}><ArrowLeft size={17} /></AppButton>
        <WhatsAppAvatarOS name={name} />
        <div className="min-w-0 flex-1"><h2 className="truncate text-sm font-semibold">{name}</h2><p className="truncate text-xs tabular-nums text-gray-500 dark:text-zinc-400">+{conversation.phone_number.replace(/^\+/, "")}{lead.data?.stage_name && <> · {lead.data.stage_name}</>}</p></div>
        {lead.data && <span className="hidden sm:inline-flex"><WhatsAppModeLabelOS mode={lead.data.mode} /></span>}
        <AppButton variant={info ? "outline" : "secondary"} size="icon" aria-label="Info kontak" title="Info kontak" aria-pressed={info ?? undefined} onClick={toggleInfo}><PanelRight size={16} /></AppButton>
      </header>
      <div className="relative min-h-0 flex-1">
        <div ref={scroller} role="log" aria-label="Pesan WhatsApp" className="h-full overflow-y-auto bg-dashboard-bg bg-[radial-gradient(var(--dashboard-border)_1px,transparent_1px)] bg-size-[20px_20px] px-3 pb-4 pt-2 sm:px-6 dark:bg-background" onScroll={(event) => { const element = event.currentTarget; nearBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 100; if (showJump === nearBottom.current) setShowJump(!nearBottom.current); }}>
          <div className="mx-auto max-w-3xl">
            {messages.hasNextPage && <div className="pt-2 text-center"><AppButton variant="outline" size="pill" className="shadow-sm" disabled={messages.isFetching} onClick={() => { const element = scroller.current; if (element) anchor.current = { height: element.scrollHeight, top: element.scrollTop }; void messages.fetchNextPage().then((result) => { if (result.isError) anchor.current = null; }); }}>{messages.isFetchingNextPage && <Loader2 size={13} className="animate-spin" />}{messages.isFetchingNextPage ? "Memuat…" : "Muat pesan sebelumnya"}</AppButton></div>}
            {messages.isPending && <MessageSkeleton />}
            {messages.isError && <div className="pt-4"><WhatsAppErrorOS error={messages.error} onRetry={() => void messages.refetch()} /></div>}
            {!messages.isPending && !messages.isError && !chats.length && <p className="mx-auto mt-10 w-fit rounded-full bg-card-bg px-4 py-2 text-xs text-gray-500 shadow-sm dark:text-zinc-400">Belum ada pesan di percakapan ini.</p>}
            {chats.map((chat, index) => {
              const previous = chats[index - 1];
              const newDay = !previous || whatsappDate(chat.created_at) !== whatsappDate(previous.created_at);
              const grouped = !newDay && previous.direction === chat.direction && previous.sender_type === chat.sender_type && Date.parse(chat.created_at) - Date.parse(previous.created_at) < GROUP_GAP_MS;
              return <div key={chat.id}>
                {newDay && <div className="flex justify-center pb-1 pt-4"><span className="rounded-full bg-card-bg/90 px-3 py-1 text-[11px] font-medium text-gray-500 shadow-sm backdrop-blur dark:bg-kanban-card-bg/90 dark:text-zinc-400">{dayLabel(chat.created_at)}</span></div>}
                <WhatsAppMessageOS chat={chat} grouped={grouped} quoted={chat.reply_to_id ? chats.find((message) => message.id === chat.reply_to_id || message.wam_id === chat.reply_to_id) : undefined} onReply={() => { setReply(chat); composer.current?.focus(); }} />
              </div>;
            })}
          </div>
        </div>
        {showJump && <AppButton variant="outline" size="iconRound" aria-label="Ke pesan terbaru" title="Ke pesan terbaru" onClick={jumpToBottom} className="absolute bottom-4 right-4 shadow-md"><ArrowDown size={16} /></AppButton>}
      </div>
      <form className="shrink-0 space-y-2 border-t border-line-soft bg-card-bg p-3" onSubmit={(event) => { event.preventDefault(); submit(); }}>
        {reply && <div className="flex items-center gap-2 rounded-xl border-l-[3px] border-claude bg-gray-50 py-2 pl-3 pr-2 text-xs dark:border-lime-bright dark:bg-zinc-800"><Reply size={14} className="shrink-0 text-claude dark:text-lime-bright" aria-hidden="true" /><div className="min-w-0 flex-1"><p className="font-semibold text-claude dark:text-lime-bright">Membalas {reply.direction === "inbound" ? name : "pesan Anda"}</p><p className="truncate text-gray-500 dark:text-zinc-400">{reply.message || `[${reply.type}]`}</p></div><AppButton type="button" variant="secondary" size="iconSm" onClick={() => setReply(null)} aria-label="Batalkan balasan"><X size={13} /></AppButton></div>}
        {conversation.window_expired && <p role="status" className="flex items-start gap-2 rounded-xl bg-kuning-t px-3 py-2 text-xs text-gray-700 dark:bg-yellow-950/40 dark:text-zinc-300"><Clock3 size={14} className="mt-px shrink-0 text-rating" aria-hidden="true" />Jendela balasan 24 jam sudah berakhir. Balasan teks bisa dikirim lagi setelah kontak mengirim pesan baru.</p>}
        <div className={`flex items-end gap-2 rounded-2xl border bg-gray-50 py-1.5 pl-3.5 pr-1.5 transition focus-within:ring-2 dark:bg-zinc-800 ${sendError ? "border-red-500 focus-within:ring-red-200 dark:focus-within:ring-red-900/40" : "border-line focus-within:border-claude focus-within:ring-claude/30"} ${conversation.window_expired ? "opacity-60" : ""}`}>
          <textarea ref={composer} id="wa-message" aria-label="Tulis pesan" placeholder={conversation.window_expired ? "Menunggu pesan baru dari kontak…" : "Tulis pesan…"} rows={1} maxLength={MESSAGE_LIMIT} value={draft} disabled={send.isPending || conversation.window_expired} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); submit(); } }} className="max-h-40 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-gray-900 placeholder:text-gray-400 focus:outline-none disabled:cursor-not-allowed dark:text-zinc-100 dark:placeholder:text-zinc-500" />
          <AppButton type="submit" size="iconRound" className="size-9" disabled={!draft.trim() || send.isPending || conversation.window_expired} aria-label={send.isPending ? "Mengirim pesan" : "Kirim pesan"}>{send.isPending ? <Loader2 size={16} className="animate-spin" /> : <SendHorizontal size={16} />}</AppButton>
        </div>
        {sendError && <p role="alert" className="px-1 text-xs text-merah">{sendError} Pesan belum terkirim; teks tetap tersimpan di kolom pesan.</p>}
        <div className="flex items-center justify-between gap-3 px-1 text-[11px] text-gray-500 dark:text-zinc-400"><p><kbd className="font-sans font-semibold">Enter</kbd> kirim · <kbd className="font-sans font-semibold">Shift+Enter</kbd> baris baru<span className="hidden sm:inline"> · Balasan manual mengalihkan percakapan ke mode manual</span></p>{draft.length > MESSAGE_LIMIT - 600 && <span className={`shrink-0 tabular-nums ${draft.length >= MESSAGE_LIMIT ? "text-merah" : ""}`}>{draft.length.toLocaleString("id-ID")} / {MESSAGE_LIMIT.toLocaleString("id-ID")}</span>}</div>
      </form>
    </section>
    <aside aria-label="Info kontak" className={`${infoOpen} absolute inset-y-0 right-0 z-20 w-80 max-w-full flex-col border-l border-line bg-card-bg shadow-xl 2xl:static 2xl:z-auto 2xl:shadow-none`}>
      <WhatsAppLeadOS tenantId={tenantId} conversation={conversation} hasActiveAgent={hasActiveAgent} onClose={() => setInfo(false)} />
    </aside>
  </>;
}

function MessageSkeleton() {
  return <div role="status" aria-label="Memuat pesan" className="space-y-3 pt-6 animate-pulse motion-reduce:animate-none">{[["start", "w-2/3 h-14"], ["end", "w-1/2 h-10"], ["start", "w-1/3 h-9"], ["end", "w-3/5 h-16"], ["start", "w-2/5 h-10"]].map(([side, size], index) => <div key={index} className={`flex ${side === "end" ? "justify-end" : ""}`}><span className={`block rounded-2xl ${size} ${side === "end" ? "bg-lime-t dark:bg-claude/30" : "bg-card-bg dark:bg-kanban-card-bg"}`} /></div>)}</div>;
}
