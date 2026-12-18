import IndustriesPageBIZ, {
  industriesTitle,
  industriesDescription,
} from "@/components/pages/IndustriesPageBIZ";
import { solutionMetadata } from "@/lib/biz-solutions";

export const metadata = solutionMetadata(
  industriesTitle,
  industriesDescription,
  "/industri",
);
export default function Page() {
  return <IndustriesPageBIZ />;
}
