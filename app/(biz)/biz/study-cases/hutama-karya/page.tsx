import { HUTAMA_KARYA_CASE_PATH } from "@/lib/biz-case-studies";
import { permanentRedirect } from "next/navigation";

export default function Page() {
  permanentRedirect(HUTAMA_KARYA_CASE_PATH);
}
