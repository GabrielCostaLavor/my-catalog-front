import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

/** Imagem do produto ou da categoria, com um espaço neutro para quem não tem. */
const ProductImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) =>
  src ? (
    <img src={src} alt={alt} loading="lazy" className={cn("h-full w-full object-cover", className)} />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground" role="img" aria-label={alt}>
      <ImageOff className="h-10 w-10 opacity-40" aria-hidden />
    </div>
  );

export default ProductImage;
