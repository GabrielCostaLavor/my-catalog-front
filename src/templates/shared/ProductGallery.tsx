import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StoreProduct } from "../types";
import ProductImage from "./ProductImage";

interface ProductGalleryProps {
  product: StoreProduct;
  /** Formato e cantos da imagem principal. */
  className?: string;
}

const ARROW =
  "absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 text-foreground shadow transition-colors hover:bg-background";

const ProductGallery = ({ product, className }: ProductGalleryProps) => {
  const { images, name } = product;
  const [current, setCurrent] = useState(0);
  const step = (delta: number) => setCurrent((index) => (index + delta + images.length) % images.length);

  useEffect(() => setCurrent(0), [product.id]);

  return (
    <div>
      <div className={cn("relative overflow-hidden bg-muted", className)}>
        <ProductImage src={images[current] ?? product.image} alt={name} />
        {images.length > 1 && (
          <>
            <button type="button" className={`${ARROW} left-4`} onClick={() => step(-1)} aria-label="Imagem anterior">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" className={`${ARROW} right-4`} onClick={() => step(1)} aria-label="Próxima imagem">
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setCurrent(index)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 ${
                index === current ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
              }`}
              aria-label={`Ver imagem ${index + 1}`}
            >
              <img src={image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
