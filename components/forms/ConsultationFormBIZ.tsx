"use client";

import type { InboundLeadPayload } from "@/apis/sales";
import AppButton from "@/components/buttons/AppButton";
import { createInboundLead } from "@/lib/actions";
import { requireApiSuccess } from "@/lib/api-result";
import { readAttribution } from "@/lib/attribution";
import { programInterests } from "@/lib/biz-programs-v2";
import { companySizes, serviceInterests, triggerMoments, V2_PRESELECT_EVENT, V2_TEXT_LINK, type V2Preselect } from "@/lib/biz-home-v2";
import { trackFormLead, trackWhatsAppLead } from "@/lib/conversion";
import { leadWhatsAppText } from "@/lib/lead-whatsapp";
import { siteProfile, WHATSAPP_URL } from "@/lib/site";
import { leadWhatsAppUrl, useLeadWhatsAppRedirect } from "@/hooks/useLeadWhatsAppRedirect";
import { showErrorToast } from "@/lib/toast";
import { IconBrandWhatsapp, IconChevronDown, IconLoader2 } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";

type Contact = { name: string; company: string; email: string; phone: string; role: string };
type Needs = { program: string; moment: string; interest: string; size: string; tools: string };

const contactFields: {
  key: keyof Contact; label: string; type?: string; autoComplete: string; placeholder?: string;
  required?: boolean; wide?: boolean; error: string; valid: (value: string) => boolean;
}[] = [
  { key: "name", label: "Nama lengkap", autoComplete: "name", placeholder: "Contoh: Rina Pratama", required: true, error: "Tulis nama Anda.", valid: (v) => v.length >= 2 },
  { key: "company", label: "Nama perusahaan", autoComplete: "organization", placeholder: "Contoh: PT Maju Bersama", required: true, error: "Tulis nama perusahaan.", valid: (v) => v.length >= 2 },
  { key: "email", label: "Email kantor", type: "email", autoComplete: "email", required: true, placeholder: "nama@perusahaan.co.id", error: "Periksa format email, contoh nama@perusahaan.co.id.", valid: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) },
  { key: "phone", label: "Nomor WhatsApp", type: "tel", autoComplete: "tel", required: true, placeholder: "0812xxxxxxxx", error: "Tulis nomor WhatsApp yang aktif, minimal 9 digit.", valid: (v) => /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 9 },
  { key: "role", label: "Jabatan", autoComplete: "organization-title", placeholder: "Contoh: Head of HC", wide: true, error: "", valid: () => true },
];

type SelectNeed = Exclude<keyof Needs, "tools">;
const needFields: { key: SelectNeed; label: string; noteLabel: string; options: readonly { value: string; label: string }[] }[] = [
  { key: "program", label: "Program yang diminati", noteLabel: "Program", options: programInterests },
  { key: "moment", label: "Apa yang ingin Anda selesaikan?", noteLabel: "Pendorong", options: triggerMoments },
  { key: "interest", label: "Layanan yang diminati", noteLabel: "Layanan", options: serviceInterests },
  { key: "size", label: "Jumlah karyawan", noteLabel: "Jumlah karyawan", options: companySizes },
];

// The API rejects a lead when these identity fields read as machine-generated text.
const identityFields = ["name", "company", "role"] as const;
class RandomTextError extends Error {}

const inputClass = "min-h-12 w-full min-w-0 rounded-lg border border-v2-rule bg-white px-3.5 text-base text-v2-ink outline-none placeholder:text-v2-ink-3/80 hover:border-v2-ink-3 focus:border-v2-forest focus:ring-3 focus:ring-v2-green/22 aria-invalid:border-v2-red aria-invalid:ring-3 aria-invalid:ring-v2-red/12";
const labelClass = "mb-1.5 block text-sm font-bold";

function toPayload(needs: Needs, contact: Contact, submissionId: string, whatsappOptIn: boolean): InboundLeadPayload {
  const note = needFields.flatMap((field) => {
    const option = field.options.find((option) => option.value === needs[field.key]);
    return option ? [`${field.noteLabel}: ${option.label}`] : [];
  });
  const tools = needs.tools.trim();
  if (tools) note.push(`Tools yang sudah dipakai: ${tools}`);
  const noteText = note.join("\n");
  return {
    company_name: contact.company.trim(),
    submission_id: submissionId,
    whatsapp_opt_in: whatsappOptIn,
    contact: {
      full_name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim(),
      job_title: contact.role.trim() || null,
    },
    // Optional context remains readable in the pipeline's first history entry.
    note: noteText || null,
    attribution: readAttribution(),
  };
}

export default function ConsultationFormBIZ() {
  const [contact, setContact] = useState<Contact>({ name: "", company: "", email: "", phone: "", role: "" });
  const [needs, setNeeds] = useState<Needs>({ program: "", moment: "", interest: "", size: "", tools: "" });
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [programPrefilled, setProgramPrefilled] = useState(false);
  const programRef = useRef<HTMLSelectElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const submittingRef = useRef(false);
  const submissionId = useRef<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [randomText, setRandomText] = useState(false);
  useLeadWhatsAppRedirect(whatsappUrl);
  const mutation = useMutation({
    mutationFn: async (payload: InboundLeadPayload) => {
      const result = await createInboundLead(payload);
      if (!result.success && result.randomText) throw new RandomTextError();
      requireApiSuccess(result);
    },
    retry: false,
    onSuccess: () => trackFormLead({ placement: "lead_form" }),
    onError: (error) => {
      if (!(error instanceof RandomTextError)) {
        showErrorToast("Formulir belum terkirim. Coba lagi atau hubungi kami lewat WhatsApp.");
        return;
      }
      setRandomText(true);
      setErrors((current) => ({
        ...current,
        ...Object.fromEntries(identityFields.filter((key) => contact[key].trim()).map((key) => [key, true])),
      }));
    },
  });

  // The fieldset stays disabled until the mutation settles, so focus waits for it.
  useEffect(() => {
    if (randomText && !mutation.isPending) formRef.current?.querySelector<HTMLElement>("#v2-name")?.focus();
  }, [randomText, mutation.isPending]);

  useEffect(() => {
    const apply = (event: Event) => {
      const { moment, interest, program } = (event as CustomEvent<V2Preselect>).detail;
      setNeeds((current) => ({ ...current, ...(moment ? { moment } : {}), ...(interest ? { interest } : {}), ...(program ? { program } : {}) }));
      if (!program) return;
      setProgramPrefilled(true);
      // Restart the one-shot pulse so a second CTA click still shows which field changed.
      const select = programRef.current;
      if (select) {
        select.classList.remove("v2-prefilled");
        void select.offsetWidth;
        select.classList.add("v2-prefilled");
      }
    };
    window.addEventListener(V2_PRESELECT_EVENT, apply);
    return () => window.removeEventListener(V2_PRESELECT_EVENT, apply);
  }, []);

  useEffect(() => {
    if (mutation.isSuccess) {
      doneRef.current?.focus({ preventScroll: true });
      doneRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [mutation.isSuccess]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || mutation.isSuccess) return;
    const next = Object.fromEntries(contactFields.map((field) => [field.key, !field.valid(contact[field.key].trim())]));
    setErrors(next);
    const firstBad = contactFields.find((field) => next[field.key]);
    if (firstBad) {
      formRef.current?.querySelector<HTMLElement>(`#v2-${firstBad.key}`)?.focus();
      return;
    }
    submittingRef.current = true;
    setRandomText(false);
    try {
      const whatsappOptIn = new FormData(event.currentTarget).has("whatsapp_opt_in");
      submissionId.current ??= crypto.randomUUID();
      const payload = toPayload(needs, contact, submissionId.current, whatsappOptIn);
      await mutation.mutateAsync(payload);
      setWhatsappUrl(leadWhatsAppUrl(leadWhatsAppText(payload, payload.note)));
    } catch {
      // The mutation displays an error and preserves all fields for a retry.
    } finally {
      submittingRef.current = false;
    }
  };

  if (mutation.isSuccess) {
    const firstName = contact.name.trim().split(/\s+/)[0];
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="scroll-mt-24 outline-none">
        <span className="mb-4 inline-flex items-center rounded-full bg-v2-lime px-3 py-1 text-xs font-extrabold text-v2-forest">Terkirim</span>
        <h3 className="font-jakarta text-3xl font-extrabold tracking-[-0.035em]">Terima kasih, {firstName}.</h3>
        <p className="mt-3 text-v2-ink-2">Kami membuka WhatsApp Ailene dengan pesan berisi data Anda. Tinggal tekan kirim, tim kami membalas di sana.</p>
        {whatsappUrl && <AppButton href={whatsappUrl} target="_self" variant="bare" size="bare" className={`${V2_TEXT_LINK} mt-5 gap-2`}>
          <IconBrandWhatsapp size={20} className="shrink-0" aria-hidden="true" />
          Belum terbuka? Buka WhatsApp
        </AppButton>}
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={submit} aria-label="Formulir konsultasi" aria-busy={mutation.isPending}>
      <h3 className="text-2xl font-extrabold tracking-[-0.03em]">Mulai dari kontak Anda.</h3>
      <p className="mt-2 text-sm text-v2-ink-2">Isi sekali, tim kami yang menghubungi Anda untuk atur waktunya.</p>
      <fieldset disabled={mutation.isPending} className="mt-6 grid min-w-0 gap-4 sm:grid-cols-2">
        <legend className="sr-only">Kontak Anda</legend>
        {contactFields.map((field) => (
          <div key={field.key} className={`min-w-0 ${field.wide ? "sm:col-span-2" : ""}`}>
            <label htmlFor={`v2-${field.key}`} className={labelClass}>
              {field.label}{!field.required && <span className="font-normal text-v2-ink-3"> (opsional)</span>}
            </label>
            <input id={`v2-${field.key}`} name={field.key} type={field.type ?? "text"} autoComplete={field.autoComplete} placeholder={field.placeholder} required={field.required}
              maxLength={field.key === "phone" ? 64 : 255} value={contact[field.key]} aria-invalid={!!errors[field.key]} aria-describedby={errors[field.key] ? `v2-err-${field.key}` : undefined}
              onChange={(event) => {
                setContact((current) => ({ ...current, [field.key]: event.target.value }));
                setErrors((current) => ({ ...current, [field.key]: false }));
              }} className={inputClass} />
            {errors[field.key] && <p id={`v2-err-${field.key}`} className="mt-1.5 text-sm font-semibold text-v2-red">
              {randomText && identityFields.some((key) => key === field.key) ? "Tulis sesuai aslinya, bukan teks uji atau ketikan acak." : field.error}
            </p>}
          </div>
        ))}
      </fieldset>
      <fieldset disabled={mutation.isPending} className="mt-6 min-w-0 border-t border-v2-rule pt-5">
        <legend className="sr-only">Kebutuhan Anda (opsional)</legend>
        <p className="mb-4 text-sm text-v2-ink-2">Bantu kami memahami kebutuhan Anda <span className="text-v2-ink-3">(opsional).</span></p>
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          {needFields.map((field) => (
            <div key={field.key} className="min-w-0">
              <label htmlFor={`v2-${field.key}`} className={labelClass}>{field.label}</label>
              <div className="relative">
                <select id={`v2-${field.key}`} ref={field.key === "program" ? programRef : undefined} name={field.key} value={needs[field.key]}
                  aria-describedby={field.key === "program" && programPrefilled ? "v2-program-hint" : undefined}
                  onChange={(event) => setNeeds((current) => ({ ...current, [field.key]: event.target.value }))} className={`${inputClass} appearance-none truncate pr-10`}>
                  <option value="">Pilih jika sudah tahu</option>
                  {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <IconChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-v2-ink-3" />
              </div>
              {field.key === "program" && programPrefilled && (
                <p id="v2-program-hint" className="mt-1.5 text-sm text-v2-ink-3">Dipilih dari tombol yang Anda klik. Bisa diganti.</p>
              )}
            </div>
          ))}
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="v2-tools" className={labelClass}>
              Tools AI yang sudah dipakai tim <span className="font-normal text-v2-ink-3">(opsional)</span>
            </label>
            <input id="v2-tools" name="tools" type="text" maxLength={200} placeholder="Contoh: Copilot, ChatGPT Enterprise" value={needs.tools}
              onChange={(event) => setNeeds((current) => ({ ...current, tools: event.target.value }))} className={inputClass} />
          </div>
        </div>
      </fieldset>
      <label className="mt-5 flex items-start gap-2 text-sm text-v2-ink-2">
        <input type="checkbox" name="whatsapp_opt_in" disabled={mutation.isPending} className="mt-0.5 size-4 shrink-0 accent-v2-forest" />
        Saya bersedia dihubungi Ailene lewat WhatsApp terkait permintaan ini.
      </label>
      <p className="mt-3 text-xs leading-relaxed text-v2-ink-3">Data Anda hanya kami pakai untuk menghubungi Anda soal konsultasi ini, sesuai UU PDP.</p>
      {mutation.isError && randomText && (
        <p role="alert" className="mt-4 rounded-lg bg-v2-red-soft px-4 py-3.5 text-sm font-semibold text-v2-red">
          Nama, perusahaan, atau jabatan terbaca seperti teks acak. Periksa lagi isian yang ditandai, lalu kirim ulang.
        </p>
      )}
      {mutation.isError && !randomText && (
        <p role="alert" className="mt-4 rounded-lg bg-v2-red-soft px-4 py-3.5 text-sm font-semibold text-v2-red">
          Formulir belum terkirim. Coba kirim lagi, atau hubungi kami lewat{" "}
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppLead({ placement: "lead_form" })} className="underline">WhatsApp di {siteProfile.phone}</a>.
        </p>
      )}
      <AppButton type="submit" variant="forestV2" size="cta" disabled={mutation.isPending} aria-busy={mutation.isPending} className="mt-6 w-full">
        {mutation.isPending && <IconLoader2 size={18} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
        {mutation.isPending ? "Mengirim..." : "Kirim permintaan konsultasi"}
      </AppButton>
    </form>
  );
}
