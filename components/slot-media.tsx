import Image from "next/image";

import type { VisualSlot } from "@/content/visuals";
import { slotSrc } from "@/content/visuals";
import { videoEmbed } from "@/lib/media";

export function SlotMedia({
  slot,
  fallback,
  alt,
  fill,
  width,
  height,
  className,
  sizes,
  priority,
}: {
  slot: VisualSlot;
  fallback: string;
  alt?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const src = slotSrc(slot, fallback);
  const label = alt ?? slot.alt;
  if (slot.kind === "video" && src) {
    const embed = videoEmbed(src);
    if (embed.type === "youtube" || embed.type === "vimeo") {
      return (
        <iframe
          src={embed.src}
          title={label || "Vídeo"}
          className={fill ? `absolute inset-0 h-full w-full ${className ?? ""}` : className}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }
    return (
      <video
        src={embed.src}
        className={fill ? `absolute inset-0 h-full w-full object-cover ${className ?? ""}` : className}
        controls
        playsInline
      />
    );
  }
  if (fill) {
    return (
      <Image
        src={src}
        alt={label}
        fill
        priority={priority}
        sizes={sizes}
        className={className}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={label}
      width={width ?? 200}
      height={height ?? 200}
      priority={priority}
      className={className}
    />
  );
}
