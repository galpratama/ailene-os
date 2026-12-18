import HutamaKaryaCasePageV2BIZ, {
  hutamaKaryaTitle,
  hutamaKaryaDescription,
} from "@/components/pages/HutamaKaryaCasePageV2BIZ";
import { solutionMetadata } from "@/lib/biz-solutions";
import { HUTAMA_KARYA_CASE_PATH } from "@/lib/biz-case-studies";

export const metadata = {
  ...solutionMetadata(
    hutamaKaryaTitle,
    hutamaKaryaDescription,
    HUTAMA_KARYA_CASE_PATH,
  ),
  openGraph: {
    title: hutamaKaryaTitle,
    description: hutamaKaryaDescription,
    url: HUTAMA_KARYA_CASE_PATH,
    locale: "id_ID",
    type: "article" as const,
    images: [
      {
        url: "/biz/case-studies/hutama-karya/hero-how-ai-learn.webp",
        width: 1600,
        height: 900,
      },
    ],
  },
};
export default function Page() {
  return <HutamaKaryaCasePageV2BIZ />;
}
