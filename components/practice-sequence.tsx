"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { Practice } from "@/content/mapa";

const frames = [
  "/visuals/sector-finance.jpg",
  "/visuals/sector-agro.jpg",
  "/visuals/sector-tech.jpg",
] as const;

function frameOf(item: Practice, index: number) {
  const src = item.image?.trim();
  return src || frames[index] || frames[0];
}

export function PracticeSequence({ items }: { items: readonly Practice[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setMotion(!reduce.matches);
    apply();
    reduce.addEventListener("change", apply);
    return () => reduce.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!motion) return;
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const total = Math.max(el.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const next = Math.min(
        items.length - 1,
        Math.floor((scrolled / total) * items.length)
      );
      setIndex(next);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items.length, motion]);

  if (!motion) {
    return (
      <ol className="mt-12 grid gap-6">
        {items.map((item, i) => (
          <li key={item.id} className="border border-border bg-card">
            <PracticePanel item={item} image={frameOf(item, i)} />
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div ref={track} className="relative mt-8 h-[240vh]">
      <div className="sticky top-20 h-[calc(100vh-6rem)] overflow-hidden border border-border">
        {items.map((item, i) => {
          const state = i === index ? "in" : i < index ? "out" : "wait";
          return (
            <article
              key={item.id}
              className={`practice-frame absolute inset-0 ${state}`}
              aria-hidden={i !== index}
            >
              <PracticePanel item={item} image={frameOf(item, i)} />
            </article>
          );
        })}
      </div>
    </div>
  );
}

function PracticePanel({ item, image }: { item: Practice; image: string }) {
  return (
    <div className="grid h-full lg:grid-cols-2">
      <div className="relative h-48 lg:h-full">
        <Image src={image} alt="" fill sizes="50vw" className="object-cover" />
      </div>
      <div className="flex flex-col justify-end bg-card px-6 py-8 sm:px-10">
        <p className="kicker text-signal">{item.index}</p>
        <h3 className="type-display mt-4 text-4xl sm:text-5xl">{item.title}</h3>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          {item.text}
        </p>
      </div>
    </div>
  );
}
