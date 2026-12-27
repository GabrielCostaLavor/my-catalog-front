import { ArrowLeft, Check, ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import { discountPercent, formatPrice, visibleOptions } from "../helpers";
import ProductGallery from "../shared/ProductGallery";
import type { ProductDetailProps } from "../types";
import ProductCard from "./components/ProductCard";
import Layout from "./Layout";

const ProductDetail = ({ product, related, loading }: ProductDetailProps) => {
  const navigate = useNavigate();
  const { add } = useCart();

  if (loading || !product) {
    return (
      <Layout>
        <main className="flex flex-1 items-center justify-center py-24 text-center">
          {loading ? (
            <p className="text-muted-foreground">Carregando...</p>
          ) : (
            <div>
              <h1 className="mb-4 text-2xl font-bold">Produto não encontrado</h1>
              <Button asChild className="rounded-full">
                <Link to={storeRoutes.products}>Voltar para Produtos</Link>
              </Button>
            </div>
          )}
        </main>
      </Layout>
    );
  }

  const options = visibleOptions(product);

  return (
    <Layout>
      <main className="flex-1 py-8">
        <div className="container">
          <Button variant="ghost" asChild className="mb-6 rounded-full">
            <Link to={storeRoutes.products}>
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden />
              Voltar
            </Link>
          </Button>

          <div className="grid animate-store-fade-in gap-8 md:grid-cols-2 lg:gap-16">
            <ProductGallery product={product} className="aspect-square rounded-3xl shadow-soft" />

            <div className="space-y-8">
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  {product.categories.map(({ id, name }) => (
                    <Badge key={id} variant="outline" className="px-4">{name}</Badge>
                  ))}
                  {product.brand && <Badge variant="secondary" className="px-4">{product.brand}</Badge>}
                </div>
                <h1 className="mb-4 text-4xl font-bold md:text-5xl">{product.name}</h1>
                {discountPercent(product) > 0 && (
                  <p className="text-lg text-muted-foreground line-through">{formatPrice(product.price)}</p>
                )}
                <p className="text-4xl font-bold text-primary">{formatPrice(product.finalPrice)}</p>
              </div>

              {product.description && (
                <div>
                  <h2 className="mb-3 text-xl font-semibold">Descrição</h2>
                  <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>
                </div>
              )}

              {product.characteristics.length > 0 && (
                <dl className="grid grid-cols-2 gap-4">
                  {product.characteristics.map(({ id, name, value }) => (
                    <div key={id} className="rounded-2xl bg-muted/50 p-4">
                      <dt className="text-xs text-muted-foreground">{name}</dt>
                      <dd className="text-sm font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="space-y-3">
                <Button
                  size="lg"
                  className="h-14 w-full rounded-full text-lg"
                  onClick={() => {
                    add(product);
                    toast.success(`${product.name} foi adicionado ao carrinho`);
                  }}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" aria-hidden />
                  Adicionar ao Carrinho
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 w-full rounded-full text-lg"
                  onClick={() => {
                    add(product);
                    navigate(storeRoutes.cart);
                  }}
                >
                  Comprar Agora
                </Button>
              </div>

              {options.length > 0 && (
                <ul className="grid grid-cols-2 gap-4 border-t border-border pt-6">
                  {options.map((option) => (
                    <li key={option} className="flex items-center gap-3 text-sm">
                      <Check className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                      {option}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-border py-16">
            <div className="container">
              <p className="mb-3 text-sm font-medium uppercase tracking-[0.3em] text-muted-foreground">
                Você também pode gostar
              </p>
              <h2 className="mb-10 text-3xl font-bold md:text-4xl">Produtos Relacionados</h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {related.slice(0, 4).map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
};

export default ProductDetail;
