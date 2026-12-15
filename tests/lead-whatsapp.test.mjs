import test from "node:test";
import assert from "node:assert/strict";
import { leadWhatsAppText } from "../lib/lead-whatsapp.ts";

const payload = (contact, extra = {}) => ({ company_name: "PT Maju Bersama", contact: { full_name: "Rina Pratama", ...contact }, ...extra });

test("the chat repeats every submitted field after the greeting", () => {
  const text = leadWhatsAppText(payload({ job_title: "Head of HC", email: "rina@maju.co.id", phone: "0812 3456 7890" }), "Pendorong: Tim belum pakai AI\nLayanan: Workshop");
  assert.equal(text, [
    "Halo Ailene! Saya baru mengisi formulir konsultasi di website dan ingin lanjut lewat WhatsApp.",
    "",
    "Nama: Rina Pratama",
    "Perusahaan: PT Maju Bersama",
    "Jabatan: Head of HC",
    "Email: rina@maju.co.id",
    "WhatsApp: 0812 3456 7890",
    "Pendorong: Tim belum pakai AI\nLayanan: Workshop",
  ].join("\n"));
});

test("blank optional fields and details are left out", () => {
  const text = leadWhatsAppText(payload({ job_title: "  ", email: null, phone: "0812345678" }), "   ");
  assert.equal(text.split("\n").length, 5);
  assert.ok(!text.includes("Jabatan"));
  assert.ok(!text.includes("Email"));
});

test("long details are capped so the wa.me link stays short", () => {
  const text = leadWhatsAppText(payload({ phone: "0812345678" }), `Kebutuhan: ${"x".repeat(2000)}`);
  assert.ok(text.length < 900);
});

test("truncating details keeps emoji intact so the redirect URL can be encoded", () => {
  const text = leadWhatsAppText(payload({ phone: "0812345678" }), `${"x".repeat(599)}🚀more`);
  assert.doesNotThrow(() => encodeURIComponent(text));
  assert.ok(text.endsWith("🚀"));
});
