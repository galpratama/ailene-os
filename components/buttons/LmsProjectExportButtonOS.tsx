"use client";

import AppButton from "@/components/buttons/AppButton";
import LmsProjectExportModalOS from "@/components/modals/LmsProjectExportModalOS";
import { Download } from "lucide-react";
import { useState } from "react";

export default function LmsProjectExportButtonOS({ projectId, projectName, sessionToken }: { projectId: string; projectName: string; sessionToken: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <AppButton type="button" variant="primary" size="sm" disabled={!sessionToken} onClick={() => setOpen(true)}>
        <Download size={14} /> Download CSV
      </AppButton>
      {open && <LmsProjectExportModalOS projectId={projectId} projectName={projectName} sessionToken={sessionToken} onClose={() => setOpen(false)} />}
    </>
  );
}
