import type { WhatsAppMessageStatus } from "@/apis/whatsapp";
import { Check, CheckCheck, Clock3, CircleAlert } from "lucide-react";

const descriptions = { sent: "Terkirim", delivered: "Diterima", read: "Dibaca", failed: "Gagal terkirim" };

export default function WhatsAppMessageStatusOS({ status }: { status: WhatsAppMessageStatus | null }) {
  return <span role="img" aria-label={status ? descriptions[status] : "Menunggu status"} title={status ? descriptions[status] : "Menunggu status"} className={status === "read" ? "text-biru" : status === "failed" ? "text-merah" : "text-gray-500 dark:text-zinc-400"}>
    {status === "read" || status === "delivered" ? <CheckCheck size={14} /> : status === "sent" ? <Check size={14} /> : status === "failed" ? <CircleAlert size={14} /> : <Clock3 size={12} />}
  </span>;
}
