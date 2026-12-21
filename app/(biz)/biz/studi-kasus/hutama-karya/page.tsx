import HutamaKaryaTransformationPageBIZ from "@/components/pages/HutamaKaryaTransformationPageBIZ";
import {
  hkTransformationCase as hk,
  hkTransformationImage,
} from "@/lib/biz-hutama-karya";
import { solutionMetadata } from "@/lib/biz-solutions";
import { CASE_STUDY_PUBLISHED, HUTAMA_KARYA_CASE_PATH } from "@/lib/biz-case-studies";

export const metadata = {
  ...solutionMetadata(hk.title, hk.description, HUTAMA_KARYA_CASE_PATH),
  robots: { index: CASE_STUDY_PUBLISHED, follow: CASE_STUDY_PUBLISHED },
  openGraph: {
    title: hk.title,
    description: hk.description,
    url: HUTAMA_KARYA_CASE_PATH,
    locale: "id_ID",
    type: "article" as const,
    images: [
      {
        url: hkTransformationImage("capstone-day.webp"),
        width: 1600,
        height: 1200,
      },
    ],
  },
  twitter: {
    card: "summary_large_image" as const,
    title: hk.title,
    description: hk.description,
    images: [hkTransformationImage("capstone-day.webp")],
  },
};
export default function Page() {
  return <HutamaKaryaTransformationPageBIZ />;
}
