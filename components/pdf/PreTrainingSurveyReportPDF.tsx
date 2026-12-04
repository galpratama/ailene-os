import { Document, Link, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { SurveyReport, SurveyReportCount } from "@/lib/survey-report";
import { C4_SCENARIO_OPTIONS, C5_BEHAVIOUR_OPTIONS } from "@/lib/pre-training-survey";

// Print colors mirror the Ailene forest/sage palette; PDF has no CSS variable context.
const colors = { forest: "#0f2b1f", green: "#2e7a36", sage: "#e2efe4", paper: "#f6f7f2", ink: "#172b21", muted: "#53625a", rule: "#dde1d6", white: "#ffffff", amber: "#8a4f00" };
const styles = StyleSheet.create({
  page: { padding: 40, paddingTop: 58, paddingBottom: 54, fontFamily: "Helvetica", fontSize: 9, lineHeight: 1.5, color: colors.ink, backgroundColor: colors.white },
  runningHeader: { position: "absolute", top: 22, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 0.6, borderBottomColor: colors.rule, paddingBottom: 8, fontSize: 7, color: colors.muted },
  footer: { position: "absolute", top: 795, height: 24, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 7, color: colors.muted, borderTopWidth: 0.6, borderTopColor: colors.rule, paddingTop: 8 },
  eyebrow: { fontSize: 8, fontWeight: 700, letterSpacing: 1.5, color: colors.green, textTransform: "uppercase" },
  title: { fontSize: 28, lineHeight: 1.1, fontWeight: 700, letterSpacing: -0.8, color: colors.forest, marginTop: 8, marginBottom: 10 },
  subtitle: { fontSize: 9, color: colors.muted, marginBottom: 20, maxWidth: 460 },
  sectionTitle: { fontSize: 12, fontWeight: 700, color: colors.forest, marginBottom: 10, marginTop: 8 },
  columns: { flexDirection: "row", gap: 22 },
  column: { flex: 1, minWidth: 0 },
  panel: { backgroundColor: colors.paper, borderRadius: 10, padding: 17, marginBottom: 15 },
  label: { fontSize: 8, color: colors.muted },
  number: { fontSize: 27, lineHeight: 1.15, fontWeight: 700, letterSpacing: -0.8, color: colors.forest, marginTop: 4 },
  note: { fontSize: 8, color: colors.muted, lineHeight: 1.5 },
  barRow: { marginBottom: 10 },
  barLabel: { flexDirection: "row", justifyContent: "space-between", gap: 10, marginBottom: 4, fontSize: 8 },
  track: { height: 5, backgroundColor: colors.rule, borderRadius: 3 },
  fill: { height: 5, backgroundColor: colors.green, borderRadius: 3 },
  heading: { marginTop: 14, marginBottom: 6, fontSize: 12, fontWeight: 700, color: colors.forest },
  paragraph: { marginBottom: 7 },
  bullet: { flexDirection: "row", gap: 7, marginBottom: 5, paddingLeft: 4 },
  question: { fontSize: 8, fontWeight: 700, color: colors.green, marginTop: 11, marginBottom: 3 },
  answer: { marginBottom: 3, fontSize: 9, color: colors.ink },
  audio: { backgroundColor: colors.paper, borderLeftWidth: 2, borderLeftColor: colors.green, padding: 9, marginTop: 5, marginBottom: 5 },
  tableRow: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: colors.rule, paddingVertical: 6, gap: 8 },
});

function clean(value: unknown) { return String(value ?? "").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\u00a0/g, " "); }
function date(value: string, time = false) {
  const parsed = new Date(value.length === 10 ? `${value}T00:00:00+07:00` : value);
  if (Number.isNaN(parsed.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric", ...(time ? { hour: "2-digit", minute: "2-digit" } : {}) }).format(parsed) + (time ? " WIB" : "");
}
function PageFrame({ report, children }: { report: SurveyReport; children: ReactNode }) {
  return <Page size="A4" style={styles.page}>
    <View style={styles.runningHeader} fixed><Text>AILENE / PRE-TRAINING SURVEY</Text><Text>{report.audience === "client" ? "VERSI KLIEN / ANONIM" : "INTERNAL / TRAINER"}</Text></View>
    <View style={styles.footer} fixed><Text>Ailene for Business / {date(report.exportedAt)}</Text></View>
    {children}
  </Page>;
}
function Heading({ number, title, subtitle }: { number: string; title: string; subtitle: string }) {
  return <View><Text style={styles.eyebrow}>{number} / PRE-TRAINING INTELLIGENCE</Text><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text></View>;
}
function Bars({ title, rows, total, limit = 8 }: { title: string; rows: SurveyReportCount[]; total: number; limit?: number }) {
  const shown = rows.slice(0, limit);
  return <View style={{ marginBottom: 16 }}>
    <Text style={styles.sectionTitle} minPresenceAhead={65}>{title}</Text>
    {shown.length === 0 ? <Text style={styles.note}>Belum ada data.</Text> : shown.map((row) => <View key={row.label} style={styles.barRow} wrap={false}>
      <View style={styles.barLabel}><Text style={{ flex: 1 }}>{clean(row.label)}</Text><Text>{row.count} / {total}</Text></View>
      <View style={styles.track}><View style={[styles.fill, { width: `${total ? Math.min(100, row.count / total * 100) : 0}%` }]} /></View>
    </View>)}
    {rows.length > limit && <Text style={styles.note}>{rows.length - limit} kategori lain tidak ditampilkan dalam grafik teratas.</Text>}
  </View>;
}
function inline(value: string) { return clean(value).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*(.*?)\*\*|__(.*?)__/g, "$1$2").replace(/`([^`]+)`/g, "$1"); }
function Markdown({ value }: { value: string }) {
  const lines = value.replace(/\r\n/g, "\n").split("\n");
  return <>{lines.map((raw, index) => {
    const line = raw.trim();
    if (!line || /^[-_*]{3,}$/.test(line)) return null;
    if (/^#{1,6} /.test(line)) return <Text key={index} style={styles.heading} minPresenceAhead={40}>{inline(line.replace(/^#+\s*/, ""))}</Text>;
    if (/^\|?[\s:|-]+\|[\s:|-]+\|?$/.test(line)) return null;
    if (line.startsWith("|") && line.endsWith("|")) return <View key={index} style={styles.tableRow} wrap={false}>{line.slice(1, -1).split("|").map((cell, cellIndex) => <Text key={cellIndex} style={{ flex: 1, fontSize: 8 }}>{inline(cell.trim())}</Text>)}</View>;
    if (/^([-*]|\d+[.)])\s+/.test(line)) return <View key={index} style={styles.bullet}><Text style={{ width: 8, color: colors.green }}>-</Text><Text style={{ flex: 1 }}>{inline(line.replace(/^([-*]|\d+[.)])\s+/, ""))}</Text></View>;
    return <Text key={index} style={styles.paragraph}>{inline(line)}</Text>;
  })}</>;
}

export function PreTrainingSurveyReportDocument({ report }: { report: SurveyReport }) {
  const r = report;
  const levelNames = ["Belum mulai", "Coba-coba", "Pengguna rutin", "Builder"];
  return <Document title={`Pre-Training Survey - ${r.campaign.clientName}`} author="Ailene for Business" subject={r.audience === "client" ? "Laporan hasil survey anonim" : "Laporan hasil survey internal trainer"} language="id-ID">
    <PageFrame report={r}>
      <View style={{ marginTop: 18, marginBottom: 34, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Text style={{ fontSize: 28, fontWeight: 700, letterSpacing: -1.6, color: colors.forest }}>ailene<Text style={{ color: colors.green }}>.</Text></Text><Text style={styles.eyebrow}>MAKE AI STICK.</Text></View>
      <Text style={styles.eyebrow}>PRE-TRAINING SURVEY / READINESS REPORT</Text>
      <Text style={{ fontSize: 39, lineHeight: 1.06, fontWeight: 700, letterSpacing: -1.2, color: colors.forest, marginTop: 16 }}>Kenali timnya.{"\n"}Tepatkan latihannya.</Text>
      <Text style={{ fontSize: 20, lineHeight: 1.2, color: colors.green, marginTop: 20, marginBottom: 12 }}>{clean(r.campaign.clientName)}</Text>
      <Text style={[styles.subtitle, { maxWidth: 410 }]}>Peta awal kebiasaan AI, pekerjaan sehari-hari, dan kebutuhan peserta untuk menyiapkan pelatihan yang relevan.</Text>
      <View style={[styles.panel, { marginTop: 10, padding: 21 }]}>
        <View style={styles.columns}>
          <View style={styles.column}><Text style={styles.label}>RESPONDEN</Text><Text style={styles.number}>{r.total}<Text style={{ fontSize: 12, color: colors.muted }}> / {r.campaign.expectedParticipants}</Text></Text><Text style={styles.note}>{r.participation === null ? "Target peserta belum ditetapkan" : `${r.participation.toFixed(0)}% dari target peserta`}</Text></View>
          <View style={styles.column}><Text style={styles.label}>DIVISI TERWAKILI</Text><Text style={styles.number}>{r.divisions.length}</Text><Text style={styles.note}>Berdasarkan jawaban peserta</Text></View>
          <View style={styles.column}><Text style={styles.label}>KEYAKINAN DIRI</Text><Text style={styles.number}>{r.averageConfidence?.toFixed(1) ?? "-"}<Text style={{ fontSize: 12, color: colors.muted }}> / 5</Text></Text><Text style={styles.note}>Rata-rata penilaian diri (C6)</Text></View>
        </View>
      </View>
      <View style={[styles.columns, { marginTop: 16 }]}><View style={styles.column}><Text style={styles.label}>JADWAL PELATIHAN</Text><Text style={{ fontSize: 11, fontWeight: 700, marginTop: 4 }}>{date(r.campaign.trainingDate)}</Text><Text style={[styles.label, { marginTop: 14 }]}>PIC PERUSAHAAN</Text><Text style={{ marginTop: 4 }}>{clean(r.campaign.picName)}</Text></View><View style={styles.column}><Text style={styles.label}>BATAS PENGISIAN</Text><Text style={{ fontSize: 11, fontWeight: 700, marginTop: 4 }}>{date(r.campaign.deadline)}</Text><Text style={[styles.label, { marginTop: 14 }]}>SNAPSHOT LAPORAN</Text><Text style={{ marginTop: 4 }}>{date(r.exportedAt, true)}</Text></View></View>
      <Text style={[styles.note, { marginTop: 30, borderTopWidth: 0.6, borderTopColor: colors.rule, paddingTop: 12 }]}>{r.audience === "client" ? "Versi klien. Memuat data agregat dan ringkasan anonim, tanpa identitas, jawaban individual, atau tautan rekaman peserta." : "Dokumen internal trainer. Memuat identitas, jawaban individual dan tautan rekaman. Bagikan hanya kepada tim yang berwenang."}</Text>
    </PageFrame>
    <PageFrame report={r}>
      <Heading number="01" title="Peta kesiapan tim" subtitle={`${r.total} responden. Hasil menggambarkan peserta yang sudah mengisi, bukan seluruh populasi perusahaan.`} />
      <View style={styles.panel}><Text style={styles.sectionTitle}>Titik awal kemampuan AI</Text>{r.levels.map((level, index) => <View key={level.label} style={{ flexDirection: "row", gap: 12, marginBottom: 11 }} wrap={false}><Text style={{ width: 24, fontSize: 10, fontWeight: 700, color: colors.green }}>{level.label}</Text><View style={{ flex: 1 }}><View style={styles.barLabel}><Text>{levelNames[index]}</Text><Text>{level.count} peserta</Text></View><View style={styles.track}><View style={[styles.fill, { width: `${r.total ? level.count / r.total * 100 : 0}%` }]} /></View></View></View>)}{r.unclassified > 0 && <Text style={styles.note}>{r.unclassified} peserta belum memiliki klasifikasi level yang dikenal.</Text>}</View>
      <View style={styles.columns}><View style={styles.column}><Bars title="Divisi yang terwakili" rows={r.divisions} total={r.total} /></View><View style={styles.column}><Bars title="Level jabatan" rows={r.jobLevels} total={r.total} /><Bars title="Frekuensi penggunaan AI" rows={r.frequency} total={r.total} limit={5} /></View></View>
      <View style={{ borderLeftWidth: 3, borderLeftColor: colors.green, paddingLeft: 12, marginTop: 7 }}><Text style={{ fontWeight: 700 }}>{r.overconfident} peserta perlu kalibrasi keyakinan diri</Text><Text style={styles.note}>Penilaian diri C6 minimal 4, dengan hasil pemetaan L0 atau L1. Ini sinyal untuk verifikasi melalui praktik, bukan penilaian kinerja karyawan.</Text></View>
      <Text style={[styles.note, { marginTop: 16 }]}>Level berasal dari rubrik survey C1, C4 dan C5 pada saat pengisian. Keyakinan diri C6 ditampilkan terpisah dari kemampuan yang dipetakan.</Text>
    </PageFrame>
    <PageFrame report={r}>
      <Heading number="02" title="Kebiasaan kerja & AI" subtitle="Jumlah pada grafik adalah peserta yang memilih kategori tersebut. Satu peserta dapat memilih beberapa kategori; persentase antar-kategori tidak dijumlahkan." />
      <View style={styles.columns}><View style={styles.column}><Bars title="Tools AI yang pernah digunakan" rows={r.tools} total={r.total} /><Bars title="Pemakaian AI saat ini" rows={r.useCases} total={r.total} /></View><View style={styles.column}><Bars title="Tools pekerjaan manual" rows={r.manualTools} total={r.total} /><Bars title="Tools AI resmi kantor" rows={r.officialTools} total={r.total} /></View></View>
    </PageFrame>
    <PageFrame report={r}>
      <Heading number="03" title="Hambatan & bahan latihan" subtitle="Gunakan gambaran ini untuk menentukan pendekatan pelatihan, kebutuhan pendampingan, dan contoh pekerjaan yang dekat dengan peserta." />
      <View style={styles.columns}><View style={styles.column}><Bars title="Kekhawatiran peserta" rows={r.concerns} total={r.total} /></View><View style={styles.column}><Bars title="Durasi pekerjaan manual" rows={r.manualDurations} total={r.total} /><Text style={styles.note}>Seorang peserta dihitung satu kali per kategori durasi, meskipun melaporkan beberapa pekerjaan dengan durasi yang sama.</Text></View></View>
      <View style={[styles.panel, { marginTop: 12 }]}><Text style={styles.sectionTitle}>Jawaban berbasis suara</Text><View style={styles.columns}><View style={styles.column}><Text style={styles.number}>{r.audio.total}</Text><Text style={styles.label}>rekaman tersimpan</Text></View><View style={styles.column}><Text style={styles.number}>{r.audio.completed}</Text><Text style={styles.label}>transkrip selesai</Text></View><View style={styles.column}><Text style={styles.number}>{r.audio.remaining}</Text><Text style={styles.label}>perlu diproses / ditinjau</Text></View></View><Text style={[styles.note, { marginTop: 12 }]}>Audio asli tetap menjadi sumber jawaban. Transkrip dapat ditinjau dan dikoreksi sebelum dipakai untuk ringkasan kebutuhan pelatihan.</Text></View>
      {!r.summary && <Text style={styles.note}>Ringkasan AI belum tersedia. Seluruh grafik pada laporan ini dihitung langsung dari jawaban yang tersimpan.</Text>}
    </PageFrame>
    {r.summary?.markdown.trim() && <PageFrame report={r}><Heading number="04" title={r.audience === "client" ? "Ringkasan kebutuhan" : "Brief untuk trainer"} subtitle={`Ringkasan tersimpan v${r.summary.version} / ${r.summary.status === "sent" ? "Ditandai terkirim" : "Draft"} / Diperbarui ${date(r.summary.updatedAt, true)}. Tinjau rekomendasi AI sebelum menjadi keputusan program.`} /><Markdown value={r.summary.markdown} /></PageFrame>}
    {r.audience === "trainer" && r.participants.length > 0 && <PageFrame report={r}>
      {r.participants.map((participant, index) => <View key={participant.id} break={index > 0}>
        <Text style={styles.eyebrow}>LAMPIRAN INTERNAL / {participant.participant_code}</Text><Text style={[styles.title, { fontSize: 23 }]}>{clean(participant.name)}</Text><Text style={styles.subtitle}>{clean(participant.division)} / {clean(participant.job_level)} / {participant.level_label} / Skor {participant.level_score.toFixed(2)} dari 3{"\n"}Dikirim {date(participant.submitted_at, true)}{participant.overconfident ? " / Perlu kalibrasi keyakinan diri" : ""}</Text>
        <Text style={styles.sectionTitle}>B. Pekerjaan sehari-hari</Text>
        <Question label="B1 / Pekerjaan manual" text={participant.answers.B1.map((task, i) => `${i + 1}. ${task.name}\n${task.frequency} / ${task.duration} / Tools: ${task.tools.join(", ")}`).join("\n\n")} />
        <VoiceAnswer participant={participant} question="B2" label="B2 / Proses yang ingin dibantu AI" text={participant.answers.B2} />
        <Question label="B3 / Dokumen atau output rutin" text={participant.answers.B3} />
        <Text style={styles.sectionTitle} minPresenceAhead={55}>C. Penggunaan AI saat ini</Text>
        <Question label="C1 / Frekuensi" text={participant.answers.C1} /><Question label="C2 / Tools yang pernah dipakai" text={participant.answers.C2.join(", ")} /><Question label="C3 / Use case saat ini" text={participant.answers.C3.join(", ")} />
        <Question label="C4 / Respons saat hasil AI kurang sesuai" text={C4_SCENARIO_OPTIONS.find((option) => option.value === participant.answers.C4)?.label ?? participant.answers.C4} />
        <Question label="C5 / Gambaran pemakaian" text={C5_BEHAVIOUR_OPTIONS.find((option) => option.value === participant.answers.C5)?.label ?? participant.answers.C5} /><Question label="C6 / Keyakinan diri" text={`${participant.answers.C6} / 5`} />
        <Text style={styles.sectionTitle} minPresenceAhead={55}>D. Kebutuhan pelatihan</Text>
        <VoiceAnswer participant={participant} question="D1" label="D1 / Harapan AI" text={participant.answers.D1} /><VoiceAnswer participant={participant} question="D2" label="D2 / Target satu bulan setelah training" text={participant.answers.D2} />
        <Question label="D3 / Referensi contoh pekerjaan" text={participant.answers.D3.filter(Boolean).join("\n")} /><Question label="D4 / Tools resmi kantor" text={participant.answers.D4} /><Question label="D5 / Kekhawatiran" text={participant.answers.D5.join(", ")} />
        <VoiceAnswer participant={participant} question="D6" label="D6 / Catatan untuk trainer" text={participant.answers.D6} />
      </View>)}
    </PageFrame>}
  </Document>;
}
function Question({ label, text }: { label: string; text: string }) { return <><Text style={styles.question} minPresenceAhead={28}>{label}</Text><Text style={styles.answer}>{clean(text.trim() || "Tidak diisi.")}</Text></>; }
function VoiceAnswer({ participant, question, label, text }: { participant: SurveyReport["participants"][number]; question: string; label: string; text: string }) {
  const audio = participant.media.find((item) => item.question_id === question && !item.deleted_at);
  return <><Question label={label} text={text || (audio ? "Jawaban disampaikan melalui rekaman." : "")} />{audio && <View style={styles.audio}><Text style={{ fontSize: 8, color: colors.green, fontWeight: 700 }}>VOICE NOTE / {audio.duration_sec} detik / {audio.transcript_status === "completed" ? "Transkrip selesai" : "Transkrip perlu ditinjau"}</Text><Text style={{ marginTop: 4 }}>{clean(audio.transcript?.trim() || "Transkrip belum tersedia. Dengarkan audio asli untuk meninjau jawaban.")}</Text>{/^https?:\/\//i.test(audio.audio_url) && <Link src={audio.audio_url} style={{ fontSize: 8, color: colors.green, marginTop: 5 }}>Dengarkan rekaman asli</Link>}</View>}</>;
}
export async function createSurveyReportBlob(report: SurveyReport) {
  const raw = await pdf(<PreTrainingSurveyReportDocument report={report} />).toBlob();
  // Stamp after pagination so continuation pages always have accurate numbering.
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const document = await PDFDocument.load(await raw.arrayBuffer());
  const font = await document.embedFont(StandardFonts.Helvetica);
  const pages = document.getPages();
  const muted = rgb(0x53 / 255, 0x62 / 255, 0x5a / 255);
  pages.forEach((page, index) => {
    const number = `${index + 1} / ${pages.length}`;
    page.drawText(number, { x: page.getWidth() - 40 - font.widthOfTextAtSize(number, 7), y: 31, size: 7, font, color: muted });
  });
  const bytes = await document.save();
  return new Blob([Uint8Array.from(bytes).buffer], { type: "application/pdf" });
}
