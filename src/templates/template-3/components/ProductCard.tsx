import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import { discountPercent, formatPrice, visibleOptions } from "../../helpers";
import ProductImage from "../../shared/ProductImage";
import type { StoreProduct } from "../../types";
import { BUY_BUTTON } from "../styles";

const ProductCard = ({ product }: { product: StoreProduct }) => {
  const { add, setOpen } = useCart();
  const discount = discountPercent(product);

  return (
    <article className="group flex h-full flex-col rounded-lg border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <Link to={storeRoutes.product(product.slug)} className="flex flex-1 flex-col">
        <div className="relative mb-3 aspect-square overflow-hidden rounded-lg bg-secondary/50">
          <ProductImage
            src={product.image}
            alt=""
            className="transition-transform duration-500 group-hover:scale-110"
          />
          {discount > 0 && (
            <span className="absolute left-2 top-2 rounded bg-sale px-2 py-1 text-xs font-bold text-white">
              {discount}% OFF
            </span>
          )}
        </div>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.brand}</p>
        <h3 className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium">{product.name}</h3>
        <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
          {visibleOptions(product).slice(0, 2).map((option) => (
            <li key={option} className="flex items-center gap-1">
              <span className="h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden />
              <span className="truncate">{option}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3">
          {discount > 0 && <p className="text-sm text-muted-foreground line-through">{formatPrice(product.price)}</p>}
          <p className="text-lg font-bold text-pix">{formatPrice(product.finalPrice)}</p>
        </div>
      </Link>
      <Button
        className={`mt-3 w-full ${BUY_BUTTON}`}
        onClick={() => {
          add(product);
          setOpen(true);
        }}
        aria-label={`Comprar ${product.name}`}
      >
        <ShoppingCart className="mr-2 h-4 w-4" aria-hidden />
        Comprar
      </Button>
    </article>
  );
};

export default ProductCard;
