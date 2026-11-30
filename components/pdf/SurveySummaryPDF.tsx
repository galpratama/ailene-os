import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";

// react-pdf cannot read CSS variables, so the PDF carries its own print palette.
const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 44,
    paddingHorizontal: 42,
    fontSize: 10,
    lineHeight: 1.55,
    color: "#17171a",
    fontFamily: "Helvetica",
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: "#d1d5db",
    paddingBottom: 10,
    marginBottom: 16,
  },
  brand: {
    fontSize: 9,
    fontWeight: 700,
    color: "#1a7a52",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  docTitle: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: 700,
    color: "#062319",
  },
  meta: {
    marginTop: 4,
    fontSize: 9,
    color: "#5a5a63",
  },
  h1: {
    fontSize: 13,
    fontWeight: 700,
    color: "#062319",
    marginTop: 14,
    marginBottom: 5,
  },
  h2: {
    fontSize: 11.5,
    fontWeight: 700,
    color: "#1a7a52",
    marginTop: 12,
    marginBottom: 4,
  },
  h3: {
    fontSize: 10.5,
    fontWeight: 700,
    color: "#17171a",
    marginTop: 8,
    marginBottom: 3,
  },
  paragraph: {
    marginBottom: 6,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 4,
    paddingLeft: 6,
  },
  bulletMark: {
    width: 12,
    fontWeight: 700,
    color: "#1a7a52",
  },
  bulletText: {
    flex: 1,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 42,
    right: 42,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: "#737373",
  },
});

function stripInlineMarkdown(line: string): string {
  return line
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/`(.+?)`/g, "$1");
}

function SurveySummaryDocument({
  clientName,
  audienceLabel,
  trainingDate,
  markdown,
}: {
  clientName: string;
  audienceLabel: string;
  trainingDate: string;
  markdown: string;
}) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");

  return (
    <Document title={`Pre-Training Survey - ${clientName} (${audienceLabel})`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.brand}>Ailene · Pre-Training Needs Analysis</Text>
          <Text style={styles.docTitle}>
            {clientName} — {audienceLabel}
          </Text>
          <Text style={styles.meta}>Tanggal Training: {trainingDate}</Text>
        </View>

        {lines.map((raw, idx) => {
          const line = raw.trim();
          if (!line) return null;
          if (line.startsWith("### ")) {
            return (
              <Text key={idx} style={styles.h3}>
                {stripInlineMarkdown(line.slice(4))}
              </Text>
            );
          }
          if (line.startsWith("## ")) {
            return (
              <Text key={idx} style={styles.h2}>
                {stripInlineMarkdown(line.slice(3))}
              </Text>
            );
          }
          if (line.startsWith("# ")) {
            return (
              <Text key={idx} style={styles.h1}>
                {stripInlineMarkdown(line.slice(2))}
              </Text>
            );
          }
          if (/^[-*]\s+/.test(line)) {
            return (
              <View key={idx} style={styles.bulletRow}>
                <Text style={styles.bulletMark}>•</Text>
                <Text style={styles.bulletText}>
                  {stripInlineMarkdown(line.replace(/^[-*]\s+/, ""))}
                </Text>
              </View>
            );
          }
          return (
            <Text key={idx} style={styles.paragraph}>
              {stripInlineMarkdown(line)}
            </Text>
          );
        })}

        <View style={styles.footer} fixed>
          <Text>Ailene (PT Pengusaha Muda Indonesia)</Text>
          <Text render={({ pageNumber, totalPages }) => `Halaman ${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function downloadSurveySummaryPdf(params: {
  clientName: string;
  audienceLabel: string;
  trainingDate: string;
  markdown: string;
  filename: string;
}) {
  const blob = await pdf(<SurveySummaryDocument {...params} />).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = params.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
