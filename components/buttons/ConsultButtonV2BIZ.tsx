"use client";

import AppButton from "@/components/buttons/AppButton";
import { preselectLeadForm, V2_FORM_ANCHOR, type V2Preselect } from "@/lib/biz-home-v2";
import type { BizBlock } from "@/lib/feature-tracking";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import type { ReactNode } from "react";

// Consult CTA that carries its program context into the form on the same page.
export default function ConsultButtonV2BIZ({
  preselect,
  placement,
  variant = "forestV2",
  className,
  children = "Jadwalkan konsultasi 20 menit",
}: {
  preselect: V2Preselect;
  placement: BizBlock;
  variant?: "forestV2" | "outlineV2";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <AppButton
      href={`#${V2_FORM_ANCHOR}`}
      variant={variant}
      size="cta"
      trackPlacement={placement}
      onClick={() => preselectLeadForm(preselect)}
      className={className}
    >
      {variant === "forestV2" && <IconBrandWhatsapp size={18} aria-hidden="true" />}
      {children}
    </AppButton>
  );
}
