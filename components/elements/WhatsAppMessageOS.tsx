"use client";

import type { WhatsAppChat } from "@/apis/whatsapp";
import AppButton from "@/components/buttons/AppButton";
import WhatsAppMessageStatusOS from "@/components/elements/WhatsAppMessageStatusOS";
import { whatsappMediaUrl, whatsappTime } from "@/lib/whatsapp";
import { FileDown, Reply } from "lucide-react";
import Image from "next/image";

function MessageContent({ chat }: { chat: WhatsAppChat }) {
  const attachment = chat.attachment && !Array.isArray(chat.attachment) ? chat.attachment : null;
  const url = whatsappMediaUrl(attachment?.storage_url);
  return <div className="space-y-2">
    {url && (chat.type === "image" || chat.type === "sticker") && <a href={url} target="_blank" rel="noopener noreferrer"><Image src={url} alt={attachment?.caption || "Lampiran WhatsApp"} width={320} height={288} unoptimized className="h-auto max-h-72 max-w-full rounded-lg object-contain" /></a>}
    {url && chat.type === "audio" && <audio src={url} controls preload="none" className="w-full max-w-72" aria-label="Pesan suara" />}
    {url && chat.type === "video" && <video src={url} controls preload="metadata" className="max-h-72 max-w-full rounded-lg" aria-label="Video WhatsApp" />}
    {url && !["image", "sticker", "audio", "video"].includes(chat.type) && <AppButton href={url} variant="outline" size="sm" className="max-w-full"><FileDown size={14} /><span className="truncate">{attachment?.filename || "Buka lampiran"}</span></AppButton>}
    {chat.type === "location" && attachment?.latitude !== undefined && attachment.longitude !== undefined && <AppButton href={`https://www.google.com/maps/search/?api=1&query=${attachment.latitude},${attachment.longitude}`} variant="textLink" size="textLink">{attachment.name || attachment.address || "Lihat lokasi"}</AppButton>}
    {Array.isArray(chat.attachment) && chat.attachment.map((contact, index) => <div key={index} className="rounded-lg border border-line-soft p-2"><p>{contact.name?.formatted_name || "Kontak"}</p>{contact.phones?.map((phone, phoneIndex) => <p key={phoneIndex} className="text-xs">{phone.phone || phone.wa_id}</p>)}</div>)}
    {attachment?.emoji && <p className="text-2xl">{attachment.emoji}</p>}
    {chat.message && <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{chat.message}</p>}
    {!chat.message && attachment?.caption && <p className="whitespace-pre-wrap break-words">{attachment.caption}</p>}
    {!chat.message && !url && !Array.isArray(chat.attachment) && !attachment?.emoji && chat.type !== "location" && <p className="text-xs italic text-gray-500">{chat.type === "text" ? "Pesan kosong" : `Pesan ${chat.type} · media belum tersedia`}</p>}
  </div>;
}

export default function WhatsAppMessageOS({ chat, quoted, onReply }: { chat: WhatsAppChat; quoted?: WhatsAppChat; onReply: () => void }) {
  const outbound = chat.direction === "outbound";
  return <article className={`group flex items-end gap-1 ${outbound ? "justify-end" : "justify-start"}`}>
    <div className={`min-w-0 max-w-[88%] rounded-xl border px-3 py-2 text-sm md:max-w-[75%] ${outbound ? "border-claude/15 bg-claude/10 dark:border-line dark:bg-zinc-800" : "border-line bg-card-bg"}`}>
      {chat.reply_to_id && <div className="mb-2 border-l-2 border-claude pl-2 text-xs text-gray-500 dark:text-zinc-400"><p className="font-medium">Membalas pesan</p><p className="line-clamp-2">{quoted?.message || (quoted ? `[${quoted.type}]` : "Pesan sebelumnya")}</p></div>}
      <MessageContent chat={chat} />
      <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] text-gray-500 dark:text-zinc-400"><span>{chat.sender_type === "agent" ? "AI · " : ""}{whatsappTime(chat.created_at)}</span>{outbound && <WhatsAppMessageStatusOS status={chat.status} />}</div>
    </div>
    <AppButton variant="secondary" size="iconSm" title="Balas pesan ini" aria-label="Balas pesan ini" onClick={onReply} className="shrink-0 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"><Reply size={13} /></AppButton>
  </article>;
}
