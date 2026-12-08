import raw from "@/content/media.json";

export type MediaKind = "image" | "video";

export type MediaItem = {
  id: string;
  kind: MediaKind;
  title: string;
  caption: string;
  /** Site path (/media/…) or an https URL for YouTube, Vimeo, or an mp4. */
  src: string;
  showOnHome: boolean;
};

export const mediaItems = raw.items as MediaItem[];

export function homeMedia() {
  return mediaItems.filter((item) => item.showOnHome);
}

export function videoEmbed(src: string):
  | { type: "file"; src: string }
  | { type: "youtube"; src: string }
  | { type: "vimeo"; src: string }
  | { type: "external"; src: string } {
  let url: URL | null = null;
  try {
    url = new URL(src);
  } catch {
    return { type: "file", src };
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return {
      type: "youtube",
      src: id ? `https://www.youtube-nocookie.com/embed/${id}` : src,
    };
  }
  if (host === "youtube.com" || host === "m.youtube.com") {
    const id =
      url.searchParams.get("v") ||
      url.pathname.split("/").filter(Boolean).pop() ||
      "";
    return {
      type: "youtube",
      src: id ? `https://www.youtube-nocookie.com/embed/${id}` : src,
    };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname.split("/").filter(Boolean).pop() || "";
    return {
      type: "vimeo",
      src: id ? `https://player.vimeo.com/video/${id}` : src,
    };
  }
  return { type: "external", src };
}
