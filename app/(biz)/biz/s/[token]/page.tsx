import { getPublicSurveyCampaign } from "@/apis/pre-training-survey";
import PreTrainingSurveyPageBIZ from "@/components/pages/PreTrainingSurveyPageBIZ";
import { LogoAilene } from "@/components/svg/LogoAilene";
import QueryProvider from "@/contexts/QueryProvider";
import { isSuccessStatus } from "@/lib/status_code";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pre-Training AI Survey",
  description: "Survey pra-pelatihan untuk menyusun materi training AI sesuai pekerjaan peserta sehari-hari.",
  robots: { index: false, follow: false },
};

function SurveyClosedView({ clientName }: { clientName?: string }) {
  return (
    <div className="flex min-h-dvh flex-col bg-off text-ink">
      <header className="mx-auto w-full max-w-xl px-5 pt-6">
        <LogoAilene className="h-6 w-auto text-ink" />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-12 text-center">
        <span className="rounded-full bg-ink/8 px-3 py-1 text-xs font-semibold text-ink-soft">
          Survey ditutup
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight">Survey sudah ditutup</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          {clientName
            ? `Masa pengisian Pre-Training Survey untuk ${clientName} telah berakhir atau ditutup oleh tim Ailene.`
            : "Tautan survey ini sudah tidak aktif atau tidak ditemukan."}
          {" "}Jika Anda masih perlu mengisi, silakan hubungi PIC training di perusahaan Anda.
        </p>
      </main>
    </div>
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const response = await getPublicSurveyCampaign(token);
  if (!isSuccessStatus(response.status) || !response.data || !response.data.is_open) {
    return <SurveyClosedView clientName={response.data?.client_name} />;
  }

  return (
    <QueryProvider>
      <PreTrainingSurveyPageBIZ token={token} campaign={response.data} />
    </QueryProvider>
  );
}
