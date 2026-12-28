"use client";

import type { LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import AdThumbnailOS from "@/components/elements/AdThumbnailOS";
import { creativeSlides, instagramEmbedUrl } from "@/lib/creatives";
import { ChevronLeft, ChevronRight, ImageOff, Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

// The creative at a viewable size: a playable video, every carousel slide, or the image.
export default function CreativeMediaOS({ creative }: { creative: LibraryCreative }) {
  const slides = creativeSlides(creative);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const slide = slides[index];
  const name = creative.ad_name ?? creative.ad_id;
  const label = slides.length > 1 ? `${name}, slide ${index + 1} of ${slides.length}` : name;
  const works = (url: string | null): url is string => !!url && !failed.includes(url);
  const embed = creative.format === "video" ? instagramEmbedUrl(creative.instagram_url) : null;

  return (
    <div className="flex w-full max-w-80 shrink-0 flex-col gap-2">
      {works(slide.video_file_url) ? (
        <video
          key={slide.video_file_url}
          src={slide.video_file_url}
          poster={slide.image_url ?? undefined}
          controls
          playsInline
          preload="metadata"
          aria-label={label}
          className="max-h-140 w-full rounded-xl border border-line-soft bg-black"
          // Meta's file links expire, so a dead one falls back to the Instagram post or the still image.
          onError={() => setFailed((urls) => [...urls, slide.video_file_url!])}
        />
      ) : embed ? (
        <iframe src={embed} title={label} loading="lazy" allow="autoplay; encrypted-media; fullscreen" className="h-140 w-full rounded-xl border border-line-soft bg-white" />
      ) : works(slide.image_url) ? (
        <Image
          key={slide.image_url}
          src={slide.image_url}
          alt={label}
          width={creative.image_width ?? 1080}
          height={creative.image_height ?? 1350}
          unoptimized
          onError={() => setFailed((urls) => [...urls, slide.image_url!])}
          className="h-auto w-full rounded-xl border border-line-soft"
        />
      ) : (
        <p className="flex h-60 flex-col items-center justify-center gap-2 rounded-xl border border-line-soft bg-gray-50 text-sm text-gray-500 dark:bg-zinc-800 dark:text-zinc-400">
          <ImageOff size={22} aria-hidden="true" />
          No preview available
        </p>
      )}

      {slides.length > 1 && (
        <>
          <div className="flex items-center justify-between gap-2">
            <AppButton type="button" variant="outline" size="icon" aria-label="Previous slide" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              <ChevronLeft size={16} aria-hidden="true" />
            </AppButton>
            <p aria-live="polite" className="text-xs tabular-nums text-gray-500 dark:text-zinc-400">
              Slide {index + 1} of {slides.length}
            </p>
            <AppButton type="button" variant="outline" size="icon" aria-label="Next slide" disabled={index === slides.length - 1} onClick={() => setIndex(index + 1)}>
              <ChevronRight size={16} aria-hidden="true" />
            </AppButton>
          </div>
          <div role="group" aria-label="Slides" className="flex flex-wrap gap-2">
            {slides.map((entry, position) => (
              <button
                key={position}
                type="button"
                aria-label={`Show slide ${position + 1}`}
                aria-pressed={position === index}
                onClick={() => setIndex(position)}
                className={`relative cursor-pointer rounded-lg outline-2 outline-offset-1 focus-visible:outline-claude dark:focus-visible:outline-lime-bright ${position === index ? "outline-claude dark:outline-lime-bright" : "outline-transparent"}`}
              >
                <AdThumbnailOS url={entry.image_url} size={48} height={60} />
                {entry.video_file_url && <Play size={14} aria-hidden="true" className="absolute inset-0 m-auto fill-white text-white drop-shadow" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
