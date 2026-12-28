"use client";

import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

// Meta thumbnail URLs are signed and expire, so a failed load falls back to a neutral tile; `fill` spans the parent at the 4:5 feed ratio.
export default function AdThumbnailOS({ url, size = 28, height = size, fill = false }: { url: string | null; size?: number; height?: number; fill?: boolean }) {
  const [failed, setFailed] = useState(false);
  const shape = fill ? "aspect-4/5 w-full" : "shrink-0";
  const style = fill ? undefined : { width: size, height };
  if (!url || failed) {
    return (
      <div className={`flex items-center justify-center rounded-lg border border-line-soft bg-gray-50 text-gray-400 dark:bg-zinc-800 dark:text-zinc-500 ${shape}`} style={style} aria-hidden="true">
        <ImageOff size={fill ? 32 : Math.round(size / 2.2)} />
      </div>
    );
  }
  return <Image src={url} alt="" width={fill ? 1080 : size} height={fill ? 1350 : height} unoptimized onError={() => setFailed(true)} className={`rounded-lg border border-line-soft object-cover ${shape}`} style={style} />;
}
