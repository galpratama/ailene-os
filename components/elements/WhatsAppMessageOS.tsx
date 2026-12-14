"use client";

import type { WhatsAppChat } from "@/apis/whatsapp";
import AppButton from "@/components/buttons/AppButton";
import WhatsAppMessageStatusOS from "@/components/elements/WhatsAppMessageStatusOS";
import { whatsappMediaUrl, whatsappTime } from "@/lib/whatsapp";
import { Bot, FileDown, MapPin, Reply, UserRound } from "lucide-react";
import Image from "next/image";

function MessageContent({ chat }: { chat: WhatsAppChat }) {
  const attachment = chat.attachment && !Array.isArray(chat.attachment) ? chat.attachment : null;
  const url = whatsappMediaUrl(attachment?.storage_url);
  return <div className="space-y-2">
    {url && (chat.type === "image" || chat.type === "sticker") && <a href={url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl"><Image src={url} alt={attachment?.caption || "Lampiran WhatsApp"} width={320} height={288} unoptimized className="h-auto max-h-72 max-w-full object-contain transition-transform duration-200 hover:scale-[1.02] motion-reduce:transition-none" /></a>}
    {url && chat.type === "audio" && <audio src={url} controls preload="none" className="w-full max-w-72" aria-label="Pesan suara" />}
    {url && chat.type === "video" && <video src={url} controls preload="metadata" className="max-h-72 max-w-full rounded-xl" aria-label="Video WhatsApp" />}
    {url && !["image", "sticker", "audio", "video"].includes(chat.type) && <AppButton href={url} variant="outline" size="sm" className="max-w-full"><FileDown size={14} /><span className="truncate">{attachment?.filename || "Buka lampiran"}</span></AppButton>}
    {chat.type === "location" && attachment?.latitude !== undefined && attachment.longitude !== undefined && <AppButton href={`https://www.google.com/maps/search/?api=1&query=${attachment.latitude},${attachment.longitude}`} variant="outline" size="sm" className="max-w-full"><MapPin size={14} /><span className="truncate">{attachment.name || attachment.address || "Lihat lokasi"}</span></AppButton>}
    {Array.isArray(chat.attachment) && chat.attachment.map((contact, index) => <div key={index} className="flex items-center gap-2.5 rounded-lg bg-black/4 p-2 dark:bg-white/5"><span className="flex size-8 items-center justify-center rounded-full bg-card-bg text-gray-500 dark:text-zinc-400"><UserRound size={15} aria-hidden="true" /></span><div className="min-w-0"><p className="truncate font-medium">{contact.name?.formatted_name || "Kontak"}</p>{contact.phones?.map((phone, phoneIndex) => <p key={phoneIndex} className="text-xs tabular-nums text-gray-500 dark:text-zinc-400">{phone.phone || phone.wa_id}</p>)}</div></div>)}
    {attachment?.emoji && <p className="text-3xl leading-none">{attachment.emoji}</p>}
    {chat.message && <p className="whitespace-pre-wrap break-words leading-relaxed [overflow-wrap:anywhere]">{chat.message}</p>}
    {!chat.message && attachment?.caption && <p className="whitespace-pre-wrap break-words leading-relaxed">{attachment.caption}</p>}
    {!chat.message && !url && !Array.isArray(chat.attachment) && !attachment?.emoji && chat.type !== "location" && <p className="text-xs italic text-gray-500 dark:text-zinc-400">{chat.type === "text" ? "Pesan kosong" : `Pesan ${chat.type} · media belum tersedia`}</p>}
  </div>;
}

// One chat bubble. `grouped` marks a follow-up from the same side within a few minutes: tighter spacing, no tail corner.
export default function WhatsAppMessageOS({ chat, quoted, grouped = false, onReply }: { chat: WhatsAppChat; quoted?: WhatsAppChat; grouped?: boolean; onReply: () => void }) {
  const outbound = chat.direction === "outbound";
  const ai = chat.sender_type === "agent";
  const corner = grouped ? "" : outbound ? "rounded-tr-md" : "rounded-tl-md";
  return <article className={`group flex items-center gap-1.5 ${outbound ? "flex-row-reverse" : ""} ${grouped ? "mt-1" : "mt-3"}`}>
    <div className={`min-w-0 max-w-[85%] rounded-2xl px-3.5 py-2 text-sm text-gray-900 shadow-[0_1px_1.5px_rgb(0_0_0/0.08)] md:max-w-[70%] dark:text-zinc-100 ${corner} ${outbound ? "bg-lime-t dark:bg-claude/40" : "bg-card-bg dark:bg-kanban-card-bg"}`}>
      {chat.reply_to_id && <div className="mb-2 rounded-lg border-l-[3px] border-claude bg-black/4 px-2.5 py-1.5 text-xs dark:border-lime-bright dark:bg-white/6"><p className="font-semibold text-claude dark:text-lime-bright">Membalas</p><p className="line-clamp-2 text-gray-600 dark:text-zinc-300">{quoted?.message || (quoted ? `[${quoted.type}]` : "Pesan sebelumnya")}</p></div>}
      <MessageContent chat={chat} />
      <div className="-mb-0.5 mt-1 flex items-center justify-end gap-1.5 text-[11px] text-gray-500 dark:text-zinc-400">
        {ai && <span className="inline-flex items-center gap-0.5 font-medium text-claude dark:text-lime-bright" title="Dibalas otomatis oleh AI agent"><Bot size={12} aria-hidden="true" />AI</span>}
        <time dateTime={chat.created_at} className="tabular-nums">{whatsappTime(chat.created_at)}</time>
        {outbound && <WhatsAppMessageStatusOS status={chat.status} />}
      </div>
    </div>
    <AppButton variant="outline" size="iconRoundSm" title="Balas pesan ini" aria-label="Balas pesan ini" onClick={onReply} className="shrink-0 shadow-sm md:opacity-0 md:transition-opacity md:group-hover:opacity-100 md:focus-visible:opacity-100"><Reply size={13} /></AppButton>
  </article>;
}
