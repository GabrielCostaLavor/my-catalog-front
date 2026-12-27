import { useCallback, useEffect, useState } from "react";
import { storeRoutes } from "@/shared/lib/store-routes";
import type { StoreBanner } from "../types";

export interface Slide {
  id: string;
  type: "image" | "video";
  url: string;
  title: string | null;
  description: string | null;
  link: string;
}

/** Slide de exemplo do template, usado só enquanto a empresa não tem banner. */
export const defaultSlide = (url: string, title: string, description: string): Slide => ({
  id: title,
  type: "image",
  url,
  title,
  description,
  link: storeRoutes.products,
});

/** Banners da empresa (ou os do template) e a troca automática entre eles. */
export function useSlides(banners: StoreBanner[], defaults: Slide[], intervalMs: number) {
  const own = banners
    .filter((banner) => banner.mediaUrl)
    .map<Slide>((banner) => ({
      id: banner.id,
      type: banner.type === "video" ? "video" : "image",
      url: banner.mediaUrl as string,
      title: banner.title,
      description: banner.description,
      link: banner.link || storeRoutes.products,
    }));
  const slides = own.length > 0 ? own : defaults;
  const count = slides.length;
  const [selected, setSelected] = useState(0);
  // A lista muda com o aparelho e na pré-visualização.
  const current = Math.min(selected, count - 1);

  useEffect(() => {
    if (count < 2) return;
    const timer = setTimeout(() => setSelected((current + 1) % count), intervalMs);
    return () => clearTimeout(timer);
  }, [current, count, intervalMs]);

  const step = useCallback(
    (delta: number) => setSelected((current + delta + count) % count),
    [current, count],
  );

  return { slides, current, goTo: setSelected, next: () => step(1), previous: () => step(-1) };
}
