import { useEffect, useState } from "react";
import { ChevronRight, Minus, Plus, ShoppingCart, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import { discountPercent, formatPrice, visibleOptions } from "../helpers";
import ProductGallery from "../shared/ProductGallery";
import type { ProductDetailProps } from "../types";
import ProductCard from "./components/ProductCard";
import Layout from "./Layout";
import { BUY_BUTTON, CONTAINER } from "./styles";

const TAB =
  "rounded-none border-b-2 border-transparent px-6 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none";
const STEP = "rounded-lg border border-border p-2 transition-colors hover:bg-secondary";

const ProductDetail = ({ product, related, loading }: ProductDetailProps) => {
  const { add, setOpen } = useCart();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => setQuantity(1), [product?.id]);

  if (loading || !product) {
    return (
      <Layout>
        <main className="flex flex-1 flex-col items-center justify-center gap-4 py-24">
          {loading ? (
            <p className="text-muted-foreground">Carregando...</p>
          ) : (
            <>
              <h1 className="text-2xl font-bold">Produto não encontrado</h1>
              <Button asChild>
                <Link to={storeRoutes.products}>Voltar para Produtos</Link>
              </Button>
            </>
          )}
        </main>
      </Layout>
    );
  }

  const category = product.categories[0];
  const options = visibleOptions(product);

  return (
    <Layout>
      <main className="flex-1">
        <nav className={`${CONTAINER} flex flex-wrap items-center gap-2 py-4 text-sm text-muted-foreground`} aria-label="Você está em">
          <Link to={storeRoutes.home} className="hover:text-primary">Home</Link>
          <ChevronRight className="h-4 w-4" aria-hidden />
          {category && (
            <>
              <Link to={storeRoutes.productsBy({ category: category.id })} className="hover:text-primary">{category.name}</Link>
              <ChevronRight className="h-4 w-4" aria-hidden />
            </>
          )}
          <span className="text-foreground">{product.name}</span>
        </nav>

        <section className={`${CONTAINER} pb-12`}>
          <div className="grid gap-8 lg:grid-cols-2">
            <ProductGallery product={product} className="aspect-square rounded-xl" />

            <div className="space-y-6">
              <div>
                <p className="text-sm uppercase tracking-wide text-muted-foreground">{product.brand}</p>
                <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.name}</h1>
              </div>

              <div className="space-y-1 rounded-xl bg-secondary/50 p-4">
                {discountPercent(product) > 0 && (
                  <p className="text-muted-foreground line-through">De: {formatPrice(product.price)}</p>
                )}
                <p className="text-3xl font-bold text-pix">{formatPrice(product.finalPrice)}</p>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium">Quantidade:</p>
                <div className="flex items-center gap-2">
                  <button type="button" className={STEP} onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Diminuir quantidade">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button type="button" className={STEP} onClick={() => setQuantity(quantity + 1)} aria-label="Aumentar quantidade">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <Button
                size="lg"
                className={`w-full py-6 ${BUY_BUTTON}`}
                onClick={() => {
                  add(product, quantity);
                  setOpen(true);
                }}
              >
                <ShoppingCart className="mr-2 h-5 w-5" aria-hidden />
                Adicionar ao Carrinho
              </Button>

              <div className="flex items-center gap-3 rounded-xl border border-border p-4">
                <Truck className="h-6 w-6 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-sm font-medium">Entrega</p>
                  <p className="text-xs text-muted-foreground">Prazo e valor combinados com a loja ao finalizar o pedido</p>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="description" className="mt-12">
            <TabsList className="h-auto w-full justify-start overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
              <TabsTrigger value="description" className={TAB}>Descrição</TabsTrigger>
              {product.characteristics.length > 0 && <TabsTrigger value="specs" className={TAB}>Informações</TabsTrigger>}
              {options.length > 0 && <TabsTrigger value="benefits" className={TAB}>Benefícios</TabsTrigger>}
            </TabsList>
            <TabsContent value="description" className="pt-6">
              <p className="whitespace-pre-line text-muted-foreground">{product.description || "Sem descrição."}</p>
            </TabsContent>
            <TabsContent value="specs" className="pt-6">
              <dl className="max-w-xl">
                {product.characteristics.map(({ id, name, value }) => (
                  <div key={id} className="flex justify-between border-b border-border py-2">
                    <dt className="text-muted-foreground">{name}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </TabsContent>
            <TabsContent value="benefits" className="pt-6">
              <ul className="space-y-2">
                {options.map((option) => (
                  <li key={option} className="flex items-center gap-2 text-muted-foreground">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-buy" aria-hidden />
                    {option}
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>
        </section>

        {related.length > 0 && (
          <section className="bg-secondary/30 py-12">
            <div className={CONTAINER}>
              <h2 className="mb-8 text-2xl font-bold">Veja Também</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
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
