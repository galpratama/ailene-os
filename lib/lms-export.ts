import type { LmsProjectExport, LmsProjectExportDataset } from "@/apis/lms";

export const lmsExportTables: { value: Exclude<LmsProjectExportDataset, "all">; label: string }[] = [
  { value: "tests", label: "Hasil pretest & post-test" },
  { value: "test_answers", label: "Detail jawaban pretest & post-test" },
  { value: "performance", label: "Performance overall per anggota" },
  { value: "chapter_progress", label: "Progress per anggota & chapter" },
  { value: "members", label: "Anggota project" },
  { value: "groups", label: "Group project" },
  { value: "chapters", label: "Chapter & level" },
  { value: "sessions", label: "Jadwal seluruh sesi" },
  { value: "pre_assessment", label: "Hasil pre-assessment CFTE" },
  { value: "pre_assessment_answers", label: "Jawaban & penilaian pre-assessment" },
  { value: "pre_assessment_domains", label: "Skor domain pre-assessment" },
  { value: "material_completions", label: "Penyelesaian materi" },
  { value: "video_completions", label: "Penyelesaian video" },
  { value: "tasks", label: "Daftar tugas & instruksi" },
  { value: "task_submissions", label: "Pengumpulan & review tugas" },
  { value: "surveys", label: "Survei & feedback kelas" },
  { value: "xp_history", label: "Riwayat XP" },
  { value: "level_history", label: "Riwayat kenaikan level" },
  { value: "use_case_submissions", label: "Use case, review & waktu dihemat" },
  { value: "guided_sessions", label: "Sesi guided use case" },
  { value: "workflows", label: "Workflow & status pengumpulan" },
  { value: "workflow_steps", label: "Langkah workflow & durasi" },
  { value: "workflow_attachments", label: "Lampiran workflow" },
  { value: "workflow_feedback", label: "Feedback workflow" },
  { value: "demo_day", label: "Pengumpulan Demo Day" },
  { value: "coaching", label: "Catatan coaching" },
];

export function downloadLmsProjectExport(file: LmsProjectExport) {
  const bytes = Uint8Array.from(atob(file.content_base64), (character) => character.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: file.content_type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = file.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
