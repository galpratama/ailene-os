"use client";

import AppButton from "@/components/buttons/AppButton";
import ArticleAdoptionVisualBIZ from "@/components/elements/ArticleAdoptionVisualBIZ";
import { plusJakarta } from "@/lib/biz-fonts";
import { ARTICLE_WHATSAPP_URL } from "@/lib/site";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const SESSION_KEY = "ailene-article-consultation-shown";
const READING_DELAY_MS = 20_000;

export default function ArticleConsultationPopupBIZ() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch { /* A blocked storage must not break reading. */ }

    const marker = document.getElementById("article-promo-training");
    if (!marker) return;
    let hasRead = false;
    let delayPassed = false;
    let shown = false;
    const maybeOpen = () => {
      if (!hasRead || !delayPassed || shown || document.visibilityState !== "visible") return;
      // Avoid interrupting another modal or an active form interaction.
      if (document.querySelector("dialog[open], [aria-modal='true']") || document.activeElement?.matches("input, textarea, select, [contenteditable='true']")) return;
      shown = true;
      try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* Once per mount if storage is unavailable. */ }
      setIsOpen(true);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        hasRead = true;
        maybeOpen();
      }
    }, { threshold: 0.15 });
    observer.observe(marker);
    const timer = window.setTimeout(() => { delayPassed = true; maybeOpen(); }, READING_DELAY_MS);
    document.addEventListener("visibilitychange", maybeOpen);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", maybeOpen);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="article-consultation-title"
      aria-describedby="article-consultation-description"
      onCancel={() => setIsOpen(false)}
      onClose={() => setIsOpen(false)}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) setIsOpen(false);
      }}
      className={`${plusJakarta.variable} article-consultation-dialog fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] max-w-190 overflow-y-auto rounded-2xl border-0 bg-biz-paper p-0 font-jakarta text-biz-forest shadow-2xl backdrop:bg-biz-forest/70 backdrop:backdrop-blur-sm`}
    >
      <div className="relative grid sm:grid-cols-[0.85fr_1.15fr]">
        <AppButton autoFocus type="button" variant="ghostBiz" size="icon" aria-label="Tutup popup" onClick={() => setIsOpen(false)} className="absolute top-3 right-3 z-10 size-11 rounded-full bg-biz-paper text-biz-forest hover:bg-biz-sage"><X size={21} aria-hidden="true" /></AppButton>
        <div className="relative isolate overflow-hidden bg-biz-forest text-white">
          <div className="relative z-10 px-7 pt-6 pb-5 sm:pt-8 sm:pb-0">
            <p className="text-lg font-semibold tracking-[-0.06em]">ailene<span className="text-biz-lime">.</span></p>
            <p className="mt-4 text-3xl leading-none font-medium tracking-[-0.055em] sm:mt-7 sm:text-[2.3rem]">Less theory.<br /><span className="text-biz-lime">More doing.</span></p>
          </div>
          <div className="hidden sm:block"><ArticleAdoptionVisualBIZ compact /></div>
          <span aria-hidden="true" className="absolute right-7 bottom-5 text-6xl font-light text-biz-lime sm:hidden">↗</span>
        </div>
        <div className="px-6 pt-7 pb-6 sm:px-9 sm:pt-16 sm:pb-9">
          <p className="text-[10px] font-bold tracking-[0.16em] text-biz-forest-light uppercase">Langkah berikutnya untuk tim Anda</p>
          <h2 id="article-consultation-title" className="mt-4 text-[clamp(1.9rem,4vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.055em]">Bacaan bagus.<br />Langkah nyata,<br /><span className="text-biz-forest-light">lebih bagus.</span></h2>
          <p id="article-consultation-description" className="mt-5 text-sm leading-relaxed text-biz-copy">Punya ide untuk tim Anda? Ceritakan tantangannya. Kita bahas pelatihan dan langkah adopsi AI yang paling relevan.</p>
          <AppButton href={ARTICLE_WHATSAPP_URL} trackPlacement="article_popup" variant="forest" size="cta" onClick={() => setIsOpen(false)} className="mt-7 w-full">Yuk, bahas di WhatsApp <ArrowUpRight size={17} aria-hidden="true" /></AppButton>
          <AppButton type="button" variant="ghostBiz" size="cta" className="mt-2 w-full text-sm" onClick={() => setIsOpen(false)}>Lanjut baca dulu</AppButton>
          <p className="mt-4 text-center text-[11px] text-biz-muted">Mulai dari percakapan. Tanpa komitmen.</p>
        </div>
      </div>
    </dialog>
  );
}
