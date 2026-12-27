import { Compass, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import { getFeatured } from "../helpers";
import { useReveal } from "../shared/use-reveal";
import type { HomeProps } from "../types";
import HeroCarousel from "./components/HeroCarousel";
import TripCard from "./components/TripCard";
import Layout from "./Layout";

const Title = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div className="mb-12 text-center">
    <h2 className="mb-4 text-3xl font-bold md:text-4xl">{title}</h2>
    <p className="text-lg text-muted-foreground">{subtitle}</p>
  </div>
);

const Home = ({ banners, categories, brands, products }: HomeProps) => {
  const featured = getFeatured(products, 6);
  const recommended = products.filter((product) => !featured.includes(product)).slice(0, 4);
  const categoriesRef = useReveal<HTMLDivElement>(":scope > *", categories.length);
  const featuredRef = useReveal<HTMLDivElement>(":scope > *", featured.length);

  return (
    <Layout>
      <main className="flex-1">
        <HeroCarousel banners={banners} />

        {categories.length > 0 && (
          <section className="container mx-auto px-4 py-16">
            <Title title="O que você está procurando?" subtitle="Escolha entre as nossas categorias" />
            <div ref={categoriesRef} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Link key={category.id} to={storeRoutes.productsBy({ category: category.id })}>
                  <div className="flex h-full flex-col items-center rounded-lg border border-primary/20 bg-gradient-to-br from-white to-primary/5 p-6 text-center transition-all hover:-translate-y-1 hover:scale-105 hover:shadow-lift">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-gradient-brand">
                      {category.image ? (
                        <img src={category.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <Compass className="h-8 w-8 text-white" aria-hidden />
                      )}
                    </div>
                    <h3 className="mb-2 text-lg font-semibold">{category.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {category.count} {category.count === 1 ? "opção" : "opções"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {brands.length > 0 && (
          <section className="bg-muted/50 py-16">
            <div className="container mx-auto px-4">
              <Title title="Nossos Parceiros" subtitle="Encontre a experiência perfeita para você" />
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {brands.slice(0, 6).map((brand) => (
                  <Link
                    key={brand.id}
                    to={storeRoutes.productsBy({ brand: brand.id })}
                    className="flex flex-col items-center justify-center gap-3 rounded-lg bg-white p-6 text-center transition-all hover:-translate-y-2 hover:shadow-lift"
                  >
                    {brand.image && <img src={brand.image} alt="" loading="lazy" className="h-10 object-contain" />}
                    <h3 className="text-sm font-semibold">{brand.name}</h3>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <section className="container mx-auto px-4 py-16">
            <div className="mb-8 flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-secondary" aria-hidden />
              <h2 className="text-3xl font-bold md:text-4xl">Viagens em Destaque</h2>
            </div>
            <div ref={featuredRef} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((product) => (
                <div key={product.id}>
                  <TripCard product={product} />
                </div>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Button asChild variant="outline" size="lg">
                <Link to={storeRoutes.products}>Ver Todas as Viagens</Link>
              </Button>
            </div>
          </section>
        )}

        {recommended.length > 0 && (
          <section className="bg-gradient-to-br from-primary/5 to-emerald-500/5 py-16">
            <div className="container mx-auto px-4">
              <Title title="Viagens Recomendadas" subtitle="Mais opções para você conhecer" />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                {recommended.map((product) => (
                  <TripCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
};

export default Home;
