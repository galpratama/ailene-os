"use client";

import AppInput from "@/components/fields/AppInput";
import AppTextArea from "@/components/fields/AppTextArea";
import AppSelect from "@/components/fields/AppSelect";
import type { ManualQuotationContent } from "@/lib/quotation-engine";

export default function QuotationDocumentFieldsOS({
  value,
  onChange,
  disabled,
  errors,
}: {
  value: ManualQuotationContent;
  onChange: (value: ManualQuotationContent) => void;
  disabled: boolean;
  errors: Record<string, string>;
}) {
  function set<K extends keyof ManualQuotationContent>(
    key: K,
    next: ManualQuotationContent[K],
  ) {
    onChange({ ...value, [key]: next });
  }
  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4">
        <h3 className="text-sm font-semibold">Identitas penawaran</h3>
        <AppInput
          inputId="quote-program"
          label="Nama program"
          required
          maxLength={200}
          value={value.program_name}
          disabled={disabled}
          onChange={(event) => set("program_name", event.target.value)}
          errorMessage={errors.program_name}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <AppInput
            inputId="quote-client"
            label="Nama legal klien"
            required
            maxLength={200}
            value={value.client_name}
            disabled={disabled}
            onChange={(event) => set("client_name", event.target.value)}
            errorMessage={errors.client_name}
          />
          <AppInput
            inputId="quote-pic"
            label="PIC klien"
            maxLength={200}
            value={value.pic_name}
            disabled={disabled}
            onChange={(event) => set("pic_name", event.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <AppInput
            inputId="quote-date"
            label="Tanggal penawaran"
            required
            type="date"
            value={value.quote_date}
            disabled={disabled}
            onChange={(event) => set("quote_date", event.target.value)}
            errorMessage={errors.quote_date}
          />
          <AppInput
            inputId="quote-validity"
            label="Berlaku hingga"
            required
            type="date"
            min={value.quote_date}
            value={value.valid_until}
            disabled={disabled}
            onChange={(event) => set("valid_until", event.target.value)}
            errorMessage={errors.valid_until}
          />
        </div>
        <AppInput
          inputId="quote-author"
          label="Disiapkan oleh / tanda tangan"
          required
          maxLength={200}
          value={value.prepared_by}
          disabled={disabled}
          onChange={(event) => set("prepared_by", event.target.value)}
          errorMessage={errors.prepared_by}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <AppSelect
            selectId="quote-delivery"
            label="Pelaksanaan"
            placeholder="Format"
            value={value.delivery}
            disabled={disabled}
            onChange={(next) =>
              set("delivery", next as ManualQuotationContent["delivery"])
            }
            options={[
              { value: "onsite", label: "Offline / onsite" },
              { value: "online", label: "Online" },
              { value: "hybrid", label: "Hybrid" },
            ]}
          />
          <AppInput
            inputId="quote-pax"
            label="Jumlah peserta"
            type="number"
            min={1}
            max={100000}
            required
            disabled={disabled}
            value={value.participants || ""}
            onChange={(event) =>
              set("participants", Number(event.target.value))
            }
            errorMessage={errors.participants}
          />
        </div>
        <AppInput
          inputId="quote-location"
          label="Lokasi"
          maxLength={500}
          value={value.location}
          disabled={disabled}
          onChange={(event) => set("location", event.target.value)}
        />
      </section>
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4">
        <h3 className="text-sm font-semibold">Latar belakang & pendekatan</h3>
        <AppTextArea
          textAreaId="quote-background"
          label="Latar belakang & tujuan program"
          rows={6}
          maxLength={10000}
          placeholder="Rangkum kebutuhan klien dari MoM atau survei P0, tanpa data pribadi yang tidak diperlukan."
          value={value.background}
          disabled={disabled}
          onChange={(event) => set("background", event.target.value)}
          errorMessage={errors.background}
        />
        <AppTextArea
          textAreaId="quote-approach"
          label="Pendekatan pembelajaran (satu poin per baris)"
          rows={5}
          maxLength={10000}
          value={value.approach}
          disabled={disabled}
          onChange={(event) => set("approach", event.target.value)}
          errorMessage={errors.approach}
        />
      </section>
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4">
        <h3 className="text-sm font-semibold">
          Aspek komersial & administrasi
        </h3>
        <AppInput
          inputId="quote-price"
          label="Nilai program final (Rp, sudah termasuk PPh)"
          type="number"
          min={0}
          max={9999999999999.99}
          step="0.01"
          value={value.final_price || ""}
          disabled={disabled}
          onChange={(event) => set("final_price", Number(event.target.value))}
          errorMessage={errors.final_price}
        />
        <p className="text-xs text-gray-500">
          Masukkan harga yang disepakati secara manual. Daftar harga, batas
          peserta, surcharge, dan approval minimum menunggu persetujuan Ko Ray.
        </p>
        <AppTextArea
          textAreaId="quote-inclusions"
          label="Cakupan / termasuk (satu poin per baris)"
          rows={4}
          maxLength={10000}
          value={value.inclusions}
          disabled={disabled}
          onChange={(event) => set("inclusions", event.target.value)}
        />
        <AppTextArea
          textAreaId="quote-terms"
          label="Ketentuan finansial & legal (satu poin per baris)"
          rows={7}
          maxLength={15000}
          placeholder="Isi ketentuan lokasi, pembayaran, langganan tools, penggunaan data, dan ketentuan kerja sama yang disepakati."
          value={value.terms}
          disabled={disabled}
          onChange={(event) => set("terms", event.target.value)}
          errorMessage={errors.terms}
        />
        <AppTextArea
          textAreaId="quote-next"
          label="Jalur lanjutan (opsional)"
          rows={3}
          maxLength={10000}
          value={value.next_steps}
          disabled={disabled}
          onChange={(event) => set("next_steps", event.target.value)}
        />
      </section>
    </div>
  );
}
