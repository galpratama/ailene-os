"use client";

import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppNumberInput from "@/components/fields/AppNumberInput";
import AppSelect, { type AppSelectOption } from "@/components/fields/AppSelect";
import AppTextArea from "@/components/fields/AppTextArea";
import FooterV2BIZ from "@/components/navigations/FooterV2BIZ";
import HeaderV2BIZ from "@/components/navigations/HeaderV2BIZ";
import { trackFormSubmit } from "@/lib/conversion";
import type { TrainerSource } from "@/apis/trainers";
import { applyAsTrainer, listSpecializationOptions } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  ClipboardCheck,
  Loader2,
  Rocket,
  Sparkles,
  Users,
} from "lucide-react";
import { FormEvent, useState } from "react";
import PageMargin from "@/components/layouts/PageMargin";
import { showErrorToast } from "@/lib/toast";
import { useMutation, useQuery } from "@tanstack/react-query";

const sourceOptions: AppSelectOption[] = [
  { value: "ai_community", label: "Komunitas AI" },
  { value: "top_alumni", label: "Alumni program Ailene" },
  { value: "domain_practitioner", label: "Praktisi bidang tertentu" },
  { value: "trainer_network", label: "Network trainer" },
  { value: "corporate_practitioner", label: "Praktisi korporat" },
  { value: "internal_referral", label: "Referensi tim Ailene" },
];

const levels = [
  ["Junior", "Belajar delivery bersama trainer senior sebelum mandiri"],
  ["Senior", "Memimpin kelas inti dan menangani topik advanced/eksekutif"],
];

const process = [
  {
    icon: ClipboardCheck,
    title: "Screening",
    description:
      "Review aplikasi dan wawancara singkat untuk memetakan keahlian dan kesiapanmu.",
  },
  {
    icon: Award,
    title: "Sertifikasi",
    description:
      "Pathway sertifikasi berjenjang sesuai level, dari materi dasar sampai delivery langsung.",
  },
  {
    icon: Rocket,
    title: "Penempatan project",
    description:
      "Dipasangkan dengan project yang sesuai spesialisasi dan level kesiapanmu.",
  },
];

export default function TrainerApplicationPageBIZ() {
  const [submitted, setSubmitted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState<TrainerSource | "">("");
  const [specializationIds, setSpecializationIds] = useState<number[]>([]);
  const [teachingExperience, setTeachingExperience] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [aiUseCase, setAiUseCase] = useState("");
  const [aiExperienceYears, setAiExperienceYears] = useState("");
  const [availabilityNotes, setAvailabilityNotes] = useState("");
  const [website, setWebsite] = useState("");

  const { data: optionsData } = useQuery({
    queryKey: ["trainer-specializations", "options"],
    queryFn: async () => requireApiData(await listSpecializationOptions()),
  });
  const apply = useMutation({
    mutationFn: async (payload: Parameters<typeof applyAsTrainer>[0]) =>
      requireApiData(await applyAsTrainer(payload)),
    onSuccess: () => {
      setSubmitted(true);
      // Only fires on a persisted application, so GTM never counts failed submits.
      trackFormSubmit({ placement: "trainer_application" });
    },
    onError: (error) => showErrorToast(error),
  });

  function toggleSpecialization(id: number) {
    setSpecializationIds((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id]
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      return showErrorToast("Nama dan email wajib diisi.");
    }
    if (!teachingExperience.trim() || !aiUseCase.trim()) {
      return showErrorToast(
        "Ceritakan pengalaman mengajar dan satu contoh use case AI kamu."
      );
    }
    if (!aiExperienceYears || Number(aiExperienceYears) < 1) {
      return showErrorToast(
        "Minimal 1 tahun pengalaman AI diperlukan untuk mendaftar."
      );
    }

    apply.mutate({
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      source: source || null,
      specialization_ids: specializationIds,
      teaching_experience: teachingExperience.trim(),
      portfolio_url: portfolioUrl.trim() || null,
      ai_use_case: aiUseCase.trim(),
      ai_experience_years: Number(aiExperienceYears),
      availability_notes: availabilityNotes.trim() || null,
      website,
    });
  }

  return (
    <div className="min-h-screen bg-off text-ink">
      <HeaderV2BIZ page="join-trainer" />
      <main>
        <section className="border-b border-ink-line bg-forest-deep text-white">
          <PageMargin className="grid gap-12 py-18 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold">
                <Sparkles size={14} className="text-lime-bright" />
                Ailene Trainer Pool
              </div>
              <h1 className="max-w-160 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Bantu tim Indonesia memakai AI, bukan cuma membicarakannya.
              </h1>
              <p className="mt-5 max-w-150 text-lg leading-relaxed text-white/70">
                Bergabung ke pool trainer freelance Ailene. Kamu akan melewati
                screening, pathway sertifikasi, lalu dipasangkan dengan project
                yang sesuai spesialisasi dan kesiapanmu.
              </p>
              <div className="mt-7 flex flex-wrap gap-5 text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <Users size={17} className="text-lime-bright" /> Project
                  sesuai demand
                </span>
                <span className="flex items-center gap-2">
                  <BadgeCheck size={17} className="text-lime-bright" /> Pathway
                  sertifikasi jelas
                </span>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {levels.map(([title, description], index) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/10 bg-white p-5 text-ink"
                >
                  <span className="text-xs font-bold text-claude">
                    LEVEL {index + 1}
                  </span>
                  <h2 className="mt-1 text-lg font-extrabold">{title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </PageMargin>
        </section>

        <section className="border-b border-ink-line bg-white">
          <PageMargin className="py-14">
            <div className="grid gap-6 sm:grid-cols-3">
              {process.map((step, index) => (
                <div key={step.title} className="flex gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lime-bright text-forest-deep">
                    <step.icon size={20} strokeWidth={2.25} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-claude">
                      LANGKAH {index + 1}
                    </p>
                    <h3 className="mt-0.5 text-base font-extrabold">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </PageMargin>
        </section>

        <section className="mx-auto max-w-200 px-7 py-16">
          {submitted ? (
            <div className="rounded-2xl border border-ink-line bg-white p-10 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-lime-bright text-forest-deep">
                <Check size={28} strokeWidth={3} />
              </div>
              <h2 className="mt-5 text-2xl font-extrabold">
                Terima kasih, aplikasimu sudah masuk.
              </h2>
              <p className="mx-auto mt-3 max-w-130 leading-relaxed text-ink-soft">
                Tim Ailene akan meninjau profilmu dan menghubungi lewat email
                atau WhatsApp untuk tahap berikutnya.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <p className="text-sm font-bold text-claude">APPLICATION</p>
                <h2 className="mt-1 text-3xl font-extrabold">
                  Ceritakan sedikit tentang dirimu
                </h2>
                <p className="mt-2 text-ink-soft">
                  Tidak perlu sempurna. Kami mencari praktisi yang kuat,
                  komunikatif, dan mau terus belajar.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-5 rounded-2xl border border-ink-line bg-white p-6 sm:p-8"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <AppInput
                    inputId="trainer-full-name"
                    label="Nama lengkap"
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Nama kamu"
                  />
                  <AppInput
                    inputId="trainer-email"
                    label="Email"
                    required
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@email.com"
                  />
                </div>
                <AppInput
                  inputId="trainer-phone"
                  label="Nomor WhatsApp"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+6281234567890"
                />
                <AppSelect
                  selectId="trainer-source"
                  label="Kamu tahu program ini dari mana?"
                  placeholder="Pilih sumber"
                  value={source}
                  onChange={(value) =>
                    setSource((value as TrainerSource) ?? "")
                  }
                  options={sourceOptions}
                />

                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-gray-700">
                    Domain expertise
                  </legend>
                  {optionsData?.list.length ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {optionsData.list.map((specialization) => (
                        <label
                          key={specialization.id}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm transition-colors has-[:checked]:border-claude has-[:checked]:bg-claude/5"
                        >
                          <input
                            type="checkbox"
                            checked={specializationIds.includes(
                              specialization.id
                            )}
                            onChange={() =>
                              toggleSpecialization(specialization.id)
                            }
                            className="accent-claude"
                          />
                          {specialization.name}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-lg bg-gray-50 px-3 py-2.5 text-sm text-gray-500">
                      Pilihan spesialisasi sedang disiapkan. Kamu tetap bisa
                      mendaftar dan menjelaskannya di pengalaman mengajar.
                    </p>
                  )}
                </fieldset>

                <AppTextArea
                  textAreaId="trainer-experience"
                  label="Pengalaman mengajar / memfasilitasi"
                  required
                  rows={4}
                  value={teachingExperience}
                  onChange={(event) =>
                    setTeachingExperience(event.target.value)
                  }
                  placeholder="Ceritakan audience, topik, dan format kelas yang pernah kamu bawakan."
                />
                <AppInput
                  inputId="trainer-portfolio"
                  label="Link portfolio / LinkedIn"
                  type="url"
                  value={portfolioUrl}
                  onChange={(event) => setPortfolioUrl(event.target.value)}
                  placeholder="https://"
                />
                <AppTextArea
                  textAreaId="trainer-ai-use-case"
                  label="Contoh use case AI yang pernah kamu kerjakan"
                  required
                  rows={4}
                  value={aiUseCase}
                  onChange={(event) => setAiUseCase(event.target.value)}
                  placeholder="Masalahnya apa, AI dipakai untuk apa, dan apa hasilnya?"
                />
                <AppNumberInput
                  inputId="trainer-ai-experience-years"
                  label="Lama pengalaman di bidang AI (tahun)"
                  required
                  value={aiExperienceYears}
                  onValueChange={setAiExperienceYears}
                  placeholder="Contoh: 2"
                />
                <AppTextArea
                  textAreaId="trainer-availability"
                  label="Ketersediaan kasar"
                  rows={3}
                  value={availabilityNotes}
                  onChange={(event) => setAvailabilityNotes(event.target.value)}
                  placeholder="Contoh: weekday setelah 18.00, Sabtu fleksibel."
                />
                <div className="absolute -left-250" aria-hidden="true">
                  <AppInput
                    inputId="trainer-website"
                    label="Website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />
                </div>
                <AppButton
                  type="submit"
                  variant="lime"
                  size="cta"
                  className="justify-center"
                  disabled={apply.isPending}
                >
                  {apply.isPending ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <ArrowRight size={17} />
                  )}
                  Kirim aplikasi
                </AppButton>
              </form>
            </>
          )}
        </section>
      </main>
      <FooterV2BIZ page="join-trainer" />
    </div>
  );
}
