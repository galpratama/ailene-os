import SpecialistPageBIZ, {
  specialistDescription,
  specialistTitle,
} from "@/components/pages/SpecialistPageBIZ";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: specialistTitle,
  description: specialistDescription,
  alternates: { canonical: "/specialist" },
  openGraph: {
    url: "/specialist",
    title: "Training AI per Divisi | Ailene",
    description: "Setiap divisi praktik di tugas, tools, dan risikonya sendiri.",
  },
};

export default function Page() {
  return <SpecialistPageBIZ />;
}
