"use client";

import AppButton from "@/components/buttons/AppButton";
import { Maximize2, X } from "lucide-react";
import { ReactNode, useEffect } from "react";

interface SheetOSProps {
  title: string;
  description?: string;
  isOpen: boolean;
  onClose: () => void;
  // Renders an "open full page" icon next to the close button.
  fullPageHref?: string;
  // Wide sheets fit long-form editors while staying within one third of a desktop viewport.
  wide?: boolean;
  // Extra-wide sheets hold report detail: charts and day-by-day tables.
  extraWide?: boolean;
  children: ReactNode;
}

// Right-side slide-over sheet used for create/edit forms across the OS app.
export default function SheetOS({
  title,
  description,
  isOpen,
  onClose,
  fullPageHref,
  wide,
  extraWide,
  children,
}: SheetOSProps) {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex justify-end bg-black/30"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative flex h-full w-full ${extraWide ? "max-w-5xl" : wide ? "max-w-md lg:max-w-[33.333vw]" : "max-w-md"} flex-col bg-white border-l border-line shadow-xl dark:bg-zinc-900`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line-soft px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-zinc-100">{title}</h2>
            {description && (
              <p className="mt-0.5 text-sm text-gray-500 dark:text-zinc-400">{description}</p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {fullPageHref && (
              <AppButton
                variant="secondary"
                size="iconSm"
                href={fullPageHref}
                title="Open full page"
              >
                <Maximize2 size={14} />
              </AppButton>
            )}
            <AppButton
              type="button"
              variant="secondary"
              size="iconSm"
              onClick={onClose}
              aria-label="Close sheet"
            >
              <X size={16} />
            </AppButton>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
