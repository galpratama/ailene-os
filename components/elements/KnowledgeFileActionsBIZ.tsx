"use client";

import type { KnowledgeItemType } from "@/apis/knowledge";
import AppButton from "@/components/buttons/AppButton";
import { trackKnowledgeAction } from "@/lib/knowledge-tracking";
import { showErrorToast } from "@/lib/toast";
import { Check, Copy, Download } from "lucide-react";
import { useEffect, useState } from "react";

export default function KnowledgeFileActionsBIZ({
  content,
  fileName,
  slug,
  type,
}: {
  content: string;
  fileName: string;
  slug: string;
  type: KnowledgeItemType;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      trackKnowledgeAction("copy", { slug, type });
    } catch {
      showErrorToast("Gagal menyalin. Coba blok teksnya lalu salin manual.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([content], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    trackKnowledgeAction("download", { slug, type });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <AppButton variant="forest" size="md" onClick={copy} aria-live="polite">
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copied ? "Tersalin" : "Salin"}
      </AppButton>
      {type === "skill" && (
        <AppButton variant="white" size="md" onClick={download}>
          <Download size={16} aria-hidden="true" /> Download {fileName}
        </AppButton>
      )}
    </div>
  );
}
