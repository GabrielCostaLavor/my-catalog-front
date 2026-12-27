import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { storeRoutes } from "@/shared/lib/store-routes";
import { discountPercent, formatPrice, isFeatured } from "../../helpers";
import ProductImage from "../../shared/ProductImage";
import { tripDetails } from "../../shared/trip-details";
import type { StoreProduct } from "../../types";
import { CTA_BUTTON } from "../styles";

const TripCard = ({ product }: { product: StoreProduct }) => {
  const discount = discountPercent(product);

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all hover:-translate-y-2 hover:shadow-lift">
      <div className="relative h-48 overflow-hidden">
        <ProductImage src={product.image} alt="" className="transition-transform group-hover:scale-110" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {product.categories[0] && (
            <Badge className="bg-white/95 font-semibold text-primary hover:bg-white">{product.categories[0].name}</Badge>
          )}
          {isFeatured(product) && <Badge className="bg-gradient-cta text-white">Destaque</Badge>}
          {discount > 0 && <Badge variant="destructive">-{discount}%</Badge>}
        </div>
      </div>
      <CardContent className="flex-1 p-4">
        {product.brand && <Badge variant="outline" className="mb-2">{product.brand}</Badge>}
        <h3 className="mb-2 line-clamp-2 text-lg font-bold">{product.name}</h3>
        {product.description && (
          <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        )}
        <ul className="space-y-2 text-sm text-muted-foreground">
          {tripDetails(product).slice(0, 3).map(({ id, name, value, icon: Icon }) => (
            <li key={id} className="flex items-center gap-2">
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">{name}: {value}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3 p-4 pt-0">
        <div>
          {discount > 0 && <p className="text-sm text-muted-foreground line-through">{formatPrice(product.price)}</p>}
          <p className="text-xl font-bold text-primary">{formatPrice(product.finalPrice)}</p>
        </div>
        <Button asChild className={CTA_BUTTON}>
          <Link to={storeRoutes.product(product.slug)} aria-label={`Ver detalhes de ${product.name}`}>Ver Detalhes</Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TripCard;
