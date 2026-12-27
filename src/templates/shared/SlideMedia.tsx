import { cn } from "@/lib/utils";
import type { Slide } from "./use-slides";

/** Imagem ou vídeo do banner, cobrindo o espaço todo. */
const SlideMedia = ({ slide, className }: { slide: Slide; className?: string }) =>
  slide.type === "video" ? (
    <video
      src={slide.url}
      className={cn("h-full w-full object-cover", className)}
      autoPlay
      loop
      muted
      playsInline
    />
  ) : (
    <img src={slide.url} alt={slide.title ?? ""} className={cn("h-full w-full object-cover", className)} />
  );

export default SlideMedia;
