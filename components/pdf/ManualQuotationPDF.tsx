import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  pdf,
} from "@react-pdf/renderer";
import { AileneLogo } from "@/components/pdf/QuotationPDF";
import { getRupiahCurrency } from "@/lib/currency";
import { quotationPrint as p } from "@/lib/quotation-print";
import type {
  ManualQuotationContent,
  QuoteModule,
} from "@/lib/quotation-engine";

const s = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingHorizontal: 36,
    paddingBottom: 84,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: p.ink,
  },
  logo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
  },
  logoSuffix: { fontSize: 9, color: p.green, marginTop: 4 },
  eyebrow: {
    fontSize: 6.5,
    letterSpacing: 2,
    color: p.green,
    fontFamily: "Helvetica-Bold",
    marginBottom: 3,
  },
  title: {
    fontSize: 17,
    fontFamily: "Helvetica-Bold",
    color: p.green,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Helvetica-Oblique",
    color: p.muted,
    fontSize: 10,
    marginBottom: 8,
  },
  number: { fontSize: 7.5, color: p.muted, marginBottom: 12 },
  meta: { backgroundColor: p.soft, paddingVertical: 7, paddingHorizontal: 8 },
  metaRow: { flexDirection: "row", marginBottom: 5 },
  metaLabel: {
    width: 110,
    fontFamily: "Helvetica-Bold",
    color: p.green,
    fontSize: 7,
  },
  metaValue: { flex: 1, fontSize: 8.5 },
  section: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 22,
    marginBottom: 11,
    paddingBottom: 12,
    borderBottomWidth: 0.8,
    borderBottomColor: p.line,
  },
  sectionNumber: {
    backgroundColor: p.accent,
    color: p.white,
    width: 21,
    paddingVertical: 3,
    textAlign: "center",
    fontFamily: "Helvetica-Bold",
  },
  sectionTitle: {
    flex: 1,
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: p.green,
  },
  paragraph: { marginBottom: 7, fontSize: 9, lineHeight: 1.35 },
  bullet: { flexDirection: "row", marginBottom: 5 },
  dot: { width: 12 },
  bulletText: { flex: 1, fontSize: 9, lineHeight: 1.35 },
  tableHead: {
    flexDirection: "row",
    backgroundColor: p.green,
    color: p.white,
    paddingVertical: 6,
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
  },
  colSession: { width: "17%", paddingHorizontal: 7 },
  colMaterial: { width: "57%", paddingHorizontal: 7 },
  colOutput: { width: "26%", paddingHorizontal: 7 },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: p.line,
  },
  sessionCell: {
    width: "17%",
    backgroundColor: p.accent,
    color: p.white,
    padding: 7,
  },
  moduleCell: { width: "57%", padding: 7, fontSize: 8, lineHeight: 1.35 },
  outcomeCell: {
    width: "26%",
    padding: 7,
    backgroundColor: p.soft,
    color: p.green,
    fontSize: 8,
    lineHeight: 1.35,
  },
  bold: { fontFamily: "Helvetica-Bold" },
  small: { fontSize: 7.5 },
  rationale: { marginTop: 5, color: p.green },
  sessionTitle: {
    marginTop: 12,
    marginBottom: 5,
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: p.green,
  },
  commercial: { flexDirection: "row", backgroundColor: p.soft, padding: 10 },
  scope: { width: "72%", paddingRight: 12 },
  price: { width: "28%", justifyContent: "center", alignItems: "flex-end" },
  amount: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: p.green,
    textAlign: "right",
  },
  tax: {
    fontSize: 8,
    color: p.muted,
    fontFamily: "Helvetica-Oblique",
    marginTop: 4,
  },
  termsTitle: {
    marginTop: 15,
    marginBottom: 8,
    fontFamily: "Helvetica-Bold",
    color: p.green,
    fontSize: 10,
  },
  sign: { marginTop: 18 },
  signSpace: { height: 28 },
  closing: {
    marginTop: 10,
    fontSize: 8,
    color: p.muted,
    fontFamily: "Helvetica-Oblique",
  },
  footer: {
    position: "absolute",
    bottom: 22,
    left: 36,
    width: 523,
    height: 52,
    borderTopWidth: 0.5,
    borderTopColor: p.line,
    paddingTop: 7,
  },
  footerColumns: { flexDirection: "row", justifyContent: "space-between" },
  contact: { width: 210, fontSize: 6.5, color: p.muted },
  address: { width: 300, textAlign: "right", fontSize: 6.5, color: p.muted },
});

function dateLabel(value: string) {
  if (!value) return "Belum ditentukan";
  return new Date(`${value}T00:00:00+07:00`).toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
function Section({ number, title }: { number: number; title: string }) {
  return (
    <View style={s.section} minPresenceAhead={60}>
      <Text style={s.sectionNumber}>{number}</Text>
      <Text style={s.sectionTitle}>{title}</Text>
    </View>
  );
}
function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n+/)
        .filter(Boolean)
        .map((line, index) => (
          <Text key={index} style={s.paragraph}>
            {line}
          </Text>
        ))}
    </>
  );
}
function Bullets({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n+/)
        .filter(Boolean)
        .map((line, index) => (
          <View key={index} style={s.bullet}>
            <Text style={s.dot}>•</Text>
            <Text style={s.bulletText}>{line.replace(/^[-•]\s*/, "")}</Text>
          </View>
        ))}
    </>
  );
}
function Footer({ number }: { number: string }) {
  return (
    <View style={s.footer} fixed>
      <View style={s.footerColumns}>
        <View style={s.contact}>
          <Text style={s.bold}>CONTACT</Text>
          <Text>{p.email}</Text>
          <Text>{p.phone}</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `${number}  |  ${pageNumber} / ${totalPages}`
            }
          >
            Halaman
          </Text>
        </View>
        <View style={s.address}>
          <Text style={s.bold}>ADDRESS</Text>
          <Text>{p.company}</Text>
          <Text>{p.address}</Text>
        </View>
      </View>
    </View>
  );
}
function deliveryLabel(value: ManualQuotationContent["delivery"]) {
  return { online: "Online", onsite: "Offline", hybrid: "Hybrid" }[value];
}
function ModuleRow({ module, index }: { module: QuoteModule; index: number }) {
  // Short chunks allow a large curriculum to continue across pages without clipping a table row.
  const chunks = Math.max(
    1,
    Math.ceil(module.topics.length / 6),
    Math.ceil(module.rationale.length / 700),
    Math.ceil(module.outcomes.length / 700),
  );
  return (
    <>
      {Array.from({ length: chunks }, (_, chunk) => (
        <View key={chunk} style={s.row} wrap={false}>
          <View style={s.sessionCell}>
            <Text style={s.bold}>{String(index + 1).padStart(2, "0")}</Text>
            <Text style={[s.bold, s.small]}>
              {chunk === 0 ? module.name : `${module.code} (lanjutan)`}
            </Text>
          </View>
          <View style={s.moduleCell}>
            {chunk === 0 && (
              <Text style={[s.bold, s.paragraph]}>
                Materi · {module.level} · {module.tools || "Tools-agnostic"}
              </Text>
            )}
            {module.topics.slice(chunk * 6, chunk * 6 + 6).map((topic, ti) => (
              <Text key={ti} style={s.paragraph}>
                • {topic.name} ({topic.minutes} menit)
              </Text>
            ))}
            {module.rationale.slice(chunk * 700, chunk * 700 + 700) && (
              <Text style={s.rationale}>
                <Text style={s.bold}>
                  {chunk === 0 ? "Kenapa penting: " : ""}
                </Text>
                {module.rationale.slice(chunk * 700, chunk * 700 + 700)}
              </Text>
            )}
          </View>
          <View style={s.outcomeCell}>
            <Text>{module.outcomes.slice(chunk * 700, chunk * 700 + 700)}</Text>
          </View>
        </View>
      ))}
    </>
  );
}

export type ManualQuotationPDFProps = {
  content: ManualQuotationContent;
  number: string;
  version: number;
  draft?: boolean;
};
export function ManualQuotationPDF({
  content: c,
  number,
  version,
  draft = false,
}: ManualQuotationPDFProps) {
  const totalMinutes = c.sessions.reduce(
    (total, session) => total + session.minutes,
    0,
  );
  const format = deliveryLabel(c.delivery);
  return (
    <Document
      title={`${number} - ${c.client_name}`}
      author={p.company}
      subject={`Proposal ${c.program_name}`}
    >
      <Page size="A4" style={s.page}>
        <View style={s.logo}>
          <AileneLogo color={p.green} width={79} />
          <Text style={s.logoSuffix}>for Business</Text>
        </View>
        <Text style={s.eyebrow}>
          SURAT PENAWARAN RESMI{draft ? " · DRAFT" : ""}
        </Text>
        <Text style={s.title}>Proposal Workshop &amp; Penawaran Harga</Text>
        <Text style={s.subtitle}>
          {c.program_name} untuk {c.client_name}
        </Text>
        <Text style={s.number}>
          {number} · Versi {version} · {dateLabel(c.quote_date)}
        </Text>
        <View style={s.meta}>
          {[
            [
              "PROGRAM",
              `${c.program_name}${c.package_name ? ` - ${c.package_name}` : ""}`,
            ],
            ["KLIEN", c.client_name],
            ...(c.pic_name ? [["PIC", c.pic_name]] : []),
            [
              "PELAKSANAAN",
              `${format}, ${c.sessions.length} sesi, ${totalMinutes / 60} jam, ${c.participants} peserta${c.location ? ` - ${c.location}` : ""}`,
            ],
            ["DISIAPKAN OLEH", c.prepared_by],
            ["BERLAKU HINGGA", dateLabel(c.valid_until)],
          ].map(([label, value]) => (
            <View key={label} style={s.metaRow}>
              <Text style={s.metaLabel}>{label}</Text>
              <Text style={s.metaValue}>{value}</Text>
            </View>
          ))}
        </View>
        <Section number={1} title="LATAR BELAKANG & TUJUAN PROGRAM" />
        <Paragraphs
          text={
            c.background || "Latar belakang dan tujuan program belum diisi."
          }
        />
        <Section number={2} title="PENDEKATAN PEMBELAJARAN" />
        <Bullets text={c.approach} />
        <Footer number={number} />
      </Page>
      <Page size="A4" style={s.page}>
        <Section number={3} title="STRUKTUR KURIKULUM" />
        <Text style={s.paragraph}>
          Program berjalan {totalMinutes / 60} jam dalam {c.sessions.length}{" "}
          sesi, dilaksanakan {format.toLowerCase()} untuk {c.participants}{" "}
          peserta{c.location ? ` di ${c.location}` : ""}.
        </Text>
        {c.sessions.map((session, si) => (
          <View key={si}>
            <Text style={s.sessionTitle} minPresenceAhead={80}>
              {session.title} · {session.minutes / 60} jam
            </Text>
            <View style={s.tableHead} minPresenceAhead={50}>
              <Text style={s.colSession}>Modul</Text>
              <Text style={s.colMaterial}>Materi &amp; Alasan</Text>
              <Text style={s.colOutput}>Expected Output</Text>
            </View>
            {session.modules.map((module, mi) => (
              <ModuleRow key={mi} module={module} index={mi} />
            ))}
            {!session.modules.length && (
              <Text style={s.paragraph}>Materi belum dipilih.</Text>
            )}
          </View>
        ))}
        {c.next_steps && (
          <>
            <Section number={4} title="JALUR LANJUTAN (OPSIONAL)" />
            <Paragraphs text={c.next_steps} />
          </>
        )}
        <Footer number={number} />
      </Page>
      <Page size="A4" style={s.page}>
        <Section
          number={c.next_steps ? 5 : 4}
          title="ASPEK KOMERSIAL & ADMINISTRASI"
        />
        <Text style={s.paragraph}>
          Berdasarkan kebutuhan pengembangan kapabilitas AI {c.client_name},
          berikut rincian penawaran investasi program:
        </Text>
        <View style={s.tableHead}>
          <Text style={{ width: "72%", paddingHorizontal: 8 }}>
            Komponen &amp; Cakupan Program
          </Text>
          <Text
            style={{ width: "28%", paddingHorizontal: 8, textAlign: "right" }}
          >
            Nilai Program
          </Text>
        </View>
        <View style={s.commercial}>
          <View style={s.scope}>
            <Text style={[s.bold, s.paragraph]}>{c.program_name}</Text>
            <Text style={s.paragraph}>
              {format} ·{" "}
              {c.sessions
                .map((session) => `${session.minutes / 60} jam`)
                .join(" + ")}{" "}
              · {c.participants} peserta
            </Text>
            <Text style={s.paragraph}>
              {c.sessions
                .flatMap((session) =>
                  session.modules.map((module) => module.name),
                )
                .join(", ")}
            </Text>
            {c.inclusions && (
              <>
                <Text style={[s.bold, s.paragraph]}>Termasuk:</Text>
                <Bullets text={c.inclusions} />
              </>
            )}
          </View>
          <View style={s.price}>
            <Text style={s.amount}>
              {c.final_price ? getRupiahCurrency(c.final_price) : "Belum diisi"}
            </Text>
            <Text style={s.tax}>Sudah termasuk PPh</Text>
          </View>
        </View>
        <Text style={s.termsTitle}>
          Ketentuan Finansial &amp; Legal (Terms &amp; Conditions)
        </Text>
        <Bullets text={c.terms || "Ketentuan belum diisi."} />
        <View style={s.sign} wrap={false}>
          <Text>Hormat kami,</Text>
          <View style={s.signSpace} />
          <Text style={s.bold}>{c.prepared_by}</Text>
          <Text>{p.company}</Text>
          <Text style={{ color: p.accent }}>biz.ailene.id</Text>
          <Text style={s.closing}>
            Dokumen ini merupakan penawaran awal untuk dikonfirmasi dan
            disetujui bersama.
          </Text>
        </View>
        <Footer number={number} />
      </Page>
    </Document>
  );
}

export async function renderManualQuotationPDF(props: ManualQuotationPDFProps) {
  return pdf(<ManualQuotationPDF {...props} />).toBlob();
}
