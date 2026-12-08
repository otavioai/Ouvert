import { ImageResponse } from "next/og";

import { site } from "@/content/site";

export const alt = "OUVERT Estratégias Corporativas — Estratégias que sobrevivem ao tempo.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

async function loadFont() {
  const css = await fetch(
    "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500&display=swap",
    {
      headers: {
        // This agent receives a TTF. A current browser agent receives WOFF2, which Satori cannot draw.
        "User-Agent": "Mozilla/5.0",
      },
      cache: "force-cache",
    }
  );
  if (!css.ok) {
    throw new Error(`Fonte do Open Graph respondeu ${css.status}.`);
  }
  const text = await css.text();
  const match = text.match(/src: url\(([^)]+)\) format\('(?:opentype|truetype)'\)/);
  if (!match) {
    throw new Error("Não achei um TTF para o Open Graph.");
  }
  const font = await fetch(match[1], { cache: "force-cache" });
  if (!font.ok) {
    throw new Error(`Arquivo da fonte respondeu ${font.status}.`);
  }
  return font.arrayBuffer();
}

export default async function OpenGraphImage() {
  const font = await loadFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#050607",
          color: "#f4f6f8",
          padding: "64px",
          fontFamily: "Instrument",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: 4,
            color: "#d7ff6a",
            textTransform: "uppercase",
          }}
        >
          <span>OUVERT</span>
          <span>Estratégias corporativas</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 76,
            lineHeight: 0.98,
            letterSpacing: -2,
            maxWidth: 980,
          }}
        >
          Estratégias que sobrevivem ao tempo.
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 24,
          }}
        >
          <span>AI Driven Strategies</span>
          <span style={{ color: "#a8b3bd" }}>{site.person}</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Instrument", data: font, weight: 500, style: "normal" }],
    }
  );
}
