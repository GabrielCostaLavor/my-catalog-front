import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import { discountPercent, formatPrice, isNew } from "../../helpers";
import ProductImage from "../../shared/ProductImage";
import type { StoreProduct } from "../../types";

const ProductCard = ({ product }: { product: StoreProduct }) => {
  const { add } = useCart();
  const discount = discountPercent(product);
  const url = storeRoutes.product(product.slug);

  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-3xl border-none bg-card transition-all duration-300 hover:-translate-y-2 hover:shadow-lift">
      <Link to={url} tabIndex={-1} aria-hidden>
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute left-4 right-4 top-4 flex items-start justify-between">
            {isNew(product) && <Badge className="px-4 py-1">Novo</Badge>}
            {discount > 0 && <Badge variant="destructive" className="ml-auto px-3 py-1">-{discount}%</Badge>}
          </div>
        </div>
      </Link>

      <CardContent className="flex-1 p-5">
        {product.brand && (
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-primary">{product.brand}</p>
        )}
        <Link to={url}>
          <h3 className="mb-2 line-clamp-2 text-base font-semibold leading-tight transition-colors hover:text-primary">
            {product.name}
          </h3>
        </Link>
        {product.categories[0] && <p className="mb-3 text-xs text-muted-foreground">{product.categories[0].name}</p>}
        {discount > 0 && <p className="text-sm text-muted-foreground line-through">{formatPrice(product.price)}</p>}
        <p className="text-xl font-bold">{formatPrice(product.finalPrice)}</p>
      </CardContent>

      <CardFooter className="p-5 pt-0">
        <Button
          className="w-full rounded-full font-medium"
          onClick={() => {
            add(product);
            toast.success(`${product.name} foi adicionado ao carrinho`);
          }}
        >
          <ShoppingCart className="mr-2 h-4 w-4" aria-hidden />
          Adicionar ao Carrinho
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
