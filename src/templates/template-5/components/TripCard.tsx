import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { storeRoutes } from "@/shared/lib/store-routes";
import { discountPercent, formatPrice, isFeatured } from "../../helpers";
import ProductImage from "../../shared/ProductImage";
import { tripDetails } from "../../shared/trip-details";
import type { StoreProduct } from "../../types";

const TripCard = ({ product }: { product: StoreProduct }) => (
  <Link to={storeRoutes.product(product.slug)} className="block h-full">
    <Card className="group flex h-full flex-col overflow-hidden border-border shadow-soft transition-all duration-300 hover:scale-[1.02] hover:shadow-lift">
      <div className="relative h-56 overflow-hidden">
        <ProductImage src={product.image} alt="" className="transition-transform duration-500 group-hover:scale-110" />
        {isFeatured(product) && (
          <Badge className="absolute right-4 top-4 bg-accent text-accent-foreground">Destaque</Badge>
        )}
        {product.categories[0] && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-sm font-semibold text-white">
            {product.categories[0].name}
          </div>
        )}
      </div>
      <CardContent className="flex-1 p-5">
        <h3 className="mb-2 text-xl font-bold transition-colors group-hover:text-primary">{product.name}</h3>
        {product.description && (
          <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        )}
        <ul className="space-y-2 text-sm text-muted-foreground">
          {tripDetails(product).slice(0, 2).map(({ id, name, value, icon: Icon }) => (
            <li key={id} className="flex items-center gap-2">
              <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              <span className="truncate">{name}: {value}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-2 p-5 pt-0">
        <div>
          {discountPercent(product) > 0 && (
            <p className="text-sm text-muted-foreground line-through">{formatPrice(product.price)}</p>
          )}
          <p className="text-xl font-bold text-primary">{formatPrice(product.finalPrice)}</p>
        </div>
        <Badge variant="outline" className="border-primary text-primary">Ver Detalhes</Badge>
      </CardFooter>
    </Card>
  </Link>
);

export default TripCard;
