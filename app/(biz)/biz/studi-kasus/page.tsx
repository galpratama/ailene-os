import CaseStudiesPageBIZ, {
  caseStudiesTitle,
  caseStudiesDescription,
} from "@/components/pages/CaseStudiesPageBIZ";
import { solutionMetadata } from "@/lib/biz-solutions";

export const metadata = solutionMetadata(
  caseStudiesTitle,
  caseStudiesDescription,
  "/studi-kasus",
);
export default function Page() {
  return <CaseStudiesPageBIZ />;
}
