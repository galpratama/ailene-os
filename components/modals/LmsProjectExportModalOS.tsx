"use client";

import type { LmsProjectExportDataset } from "@/apis/lms";
import AppButton from "@/components/buttons/AppButton";
import AppSelect from "@/components/fields/AppSelect";
import SheetOS from "@/components/modals/SheetOS";
import { exportLmsProject } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { downloadLmsProjectExport, lmsExportTables } from "@/lib/lms-export";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useMutation } from "@tanstack/react-query";
import { Archive, Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const reports = [
  { key: "tests", title: "Hasil pretest & post-test", body: "Semua hasil tes dari chapter pertama sampai terakhir, termasuk skor, waktu submit, dan jawaban mentah.", icon: FileSpreadsheet },
  { key: "performance", title: "Performance overall", body: "Satu baris per anggota: progress, pre-assessment, skor tes, perubahan skor, XP, tugas, use case, workflow, dan Demo Day.", icon: FileSpreadsheet },
  { key: "all", title: "Seluruh data mentah", body: `${lmsExportTables.length} file CSV dalam satu ZIP. Termasuk jawaban per soal, progress chapter, materi/video, review tugas, survei, dan riwayat aktivitas.`, icon: Archive },
] satisfies { key: LmsProjectExportDataset; title: string; body: string; icon: typeof Download }[];

export default function LmsProjectExportModalOS({
  projectId, projectName, sessionToken, onClose,
}: {
  projectId: string;
  projectName: string;
  sessionToken: string;
  onClose: () => void;
}) {
  const [dataset, setDataset] = useState<LmsProjectExportDataset>("test_answers");
  const dialogRef = useRef<HTMLDivElement>(null);
  const mutation = useMutation({
    mutationFn: async (key: LmsProjectExportDataset) => requireApiData(await exportLmsProject({ project_id: projectId, dataset: key })),
    retry: false,
    onSuccess: (file) => {
      downloadLmsProjectExport(file);
      const total = file.files.reduce((count, item) => count + item.rows, 0);
      showSuccessToast(`${file.files.length} file, ${total.toLocaleString("id-ID")} baris berhasil diekspor.`);
    },
    onError: (error) => showErrorToast(error, "Gagal menyiapkan ekspor project. Silakan coba lagi."),
  });

  useEffect(() => {
    const previous = document.activeElement;
    dialogRef.current?.querySelector<HTMLElement>("button")?.focus();
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus(); };
  }, []);

  const download = (key: LmsProjectExportDataset) => {
    if (mutation.isPending || !sessionToken) return;
    mutation.mutate(key);
  };

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Download CSV ${projectName}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") { event.stopPropagation(); onClose(); }
        if (event.key !== "Tab") return;
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex="0"]');
        if (!focusable?.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }}>
      <SheetOS isOpen onClose={onClose} title="Download CSV" description={projectName}>
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <p className="text-sm leading-relaxed text-gray-500 dark:text-zinc-400">
            Data lengkap dari database untuk project ini, tanpa filter tanggal atau batas halaman. Group testing ikut disertakan dengan kolom <span className="font-semibold">is_testing</span>.
          </p>
          <div className="space-y-3">
            {reports.map(({ key, title, body, icon: Icon }) => (
              <section key={key} className="rounded-xl border border-line bg-card-bg p-4">
                <div className="flex items-center gap-2.5">
                  <Icon size={18} className="shrink-0 text-claude" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{title}</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-zinc-400">{body}</p>
                <AppButton type="button" variant={key === "all" ? "outline" : "primary"} size="sm" className="mt-4 w-full" disabled={mutation.isPending || !sessionToken} onClick={() => download(key)}>
                  {mutation.isPending && mutation.variables === key ? <Loader2 size={14} className="animate-spin motion-reduce:animate-none" /> : <Download size={14} />}
                  {mutation.isPending && mutation.variables === key ? "Menyiapkan file..." : key === "all" ? "Download semua CSV (.zip)" : "Download CSV"}
                </AppButton>
              </section>
            ))}
          </div>
          <section className="border-t border-line-soft pt-5">
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-zinc-100">CSV per tabel</h3>
            <AppSelect selectId="lms-export-dataset" label="Data yang ingin diunduh" placeholder="Pilih tabel" value={dataset} options={lmsExportTables} disabled={mutation.isPending} onChange={(value) => setDataset(value as LmsProjectExportDataset)} />
            <AppButton type="button" variant="outline" size="sm" className="mt-3 w-full" disabled={mutation.isPending || !sessionToken} onClick={() => download(dataset)}>
              {mutation.isPending && mutation.variables === dataset ? <Loader2 size={14} className="animate-spin motion-reduce:animate-none" /> : <Download size={14} />}
              Download tabel terpilih
            </AppButton>
          </section>
          <p className="text-xs leading-relaxed text-gray-500 dark:text-zinc-400">Ekspor memuat data yang masih tersimpan di database. Timestamp menggunakan UTC. Skor kosong berarti belum tersedia. Riwayat tes nonaktif tetap masuk; progress mengikuti kurikulum aktif yang berlaku untuk tiap anggota.</p>
          {mutation.isPending && <p role="status" className="text-xs text-gray-500 dark:text-zinc-400">Sedang membaca data lengkap dan menyiapkan unduhan...</p>}
        </div>
      </SheetOS>
    </div>
  );
}
