import { CreditCard, MessageCircle, Shield, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import { getFeatured } from "../helpers";
import ProductImage from "../shared/ProductImage";
import { useReveal } from "../shared/use-reveal";
import type { HomeProps } from "../types";
import HeroBanner from "./components/HeroBanner";
import ProductCard from "./components/ProductCard";
import Layout from "./Layout";
import { CONTAINER } from "./styles";

const BADGES = [
  { icon: Shield, title: "Compra Segura", description: "Seus dados protegidos" },
  { icon: Truck, title: "Entrega", description: "Combine com a loja" },
  { icon: CreditCard, title: "Pagamento", description: "Combine a melhor forma" },
  { icon: MessageCircle, title: "Atendimento", description: "Direto pelo WhatsApp" },
];

const Home = ({ banners, categories, products }: HomeProps) => {
  const featured = getFeatured(products, 10);
  const badgesRef = useReveal<HTMLDivElement>(":scope > *");
  const categoriesRef = useReveal<HTMLDivElement>(":scope > *", categories.length);
  const productsRef = useReveal<HTMLDivElement>(":scope > *", featured.length);

  return (
    <Layout>
      <main className="flex-1">
        <HeroBanner banners={banners} />

        <section className="border-y border-border bg-secondary/40">
          <div ref={badgesRef} className={`${CONTAINER} grid grid-cols-2 gap-4 py-6 md:grid-cols-4`}>
            {BADGES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" aria-hidden />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">{title}</h2>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {categories.length > 0 && (
          <section className="py-12">
            <div className={CONTAINER}>
              <h2 className="mb-8 text-center text-2xl font-bold">Categorias em Destaque</h2>
              <div ref={categoriesRef} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={storeRoutes.productsBy({ category: category.id })}
                    className="group relative overflow-hidden rounded-xl border border-border bg-card transition-shadow duration-300 hover:shadow-xl"
                  >
                    <div className="aspect-square overflow-hidden">
                      <ProductImage
                        src={category.image}
                        alt=""
                        className="transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/80 to-transparent p-3 pt-8 text-center">
                      <h3 className="text-sm font-semibold text-background">{category.name}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <section className="bg-secondary/30 py-12">
            <div className={CONTAINER}>
              <h2 className="mb-8 text-center text-2xl font-bold">Produtos em Destaque</h2>
              <div ref={productsRef} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {featured.map((product) => (
                  <div key={product.id}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
              <div className="mt-8 text-center">
                <Button asChild variant="outline" size="lg">
                  <Link to={storeRoutes.products}>Ver Todos os Produtos</Link>
                </Button>
              </div>
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
};

export default Home;
