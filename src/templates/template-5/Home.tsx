import { ArrowRight, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import { getFeatured } from "../helpers";
import { useReveal } from "../shared/use-reveal";
import type { HomeProps } from "../types";
import HeroCarousel from "./components/HeroCarousel";
import TripCard from "./components/TripCard";
import Layout from "./Layout";

const Home = ({ banners, categories, products }: HomeProps) => {
  const featured = getFeatured(products, 8);
  const recommended = products.filter((product) => !featured.includes(product)).slice(0, 3);
  const categoriesRef = useReveal<HTMLDivElement>(":scope > *", categories.length);
  const featuredRef = useReveal<HTMLDivElement>(":scope > *", featured.length);

  return (
    <Layout>
      <main className="flex-1">
        <div className="container mx-auto animate-store-fade-in px-4 py-8">
          <HeroCarousel banners={banners} />
        </div>

        {categories.length > 0 && (
          <section className="container mx-auto px-4 py-16">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-4xl font-bold">Explore por Categoria</h2>
              <p className="text-lg text-muted-foreground">Encontre a aventura perfeita para você</p>
            </div>
            <div ref={categoriesRef} className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-6">
              {categories.map((category) => (
                <Link key={category.id} to={storeRoutes.productsBy({ category: category.id })}>
                  <div className="group flex h-full flex-col items-center rounded-xl border border-border bg-card p-6 text-center shadow-soft transition-all duration-300 hover:scale-105 hover:shadow-lift">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-primary/10 transition-transform duration-300 group-hover:scale-110">
                      {category.image ? (
                        <img src={category.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <Compass className="h-8 w-8 text-primary" aria-hidden />
                      )}
                    </div>
                    <h3 className="text-lg font-semibold">{category.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <section className="bg-muted py-16">
            <div className="container mx-auto px-4">
              <div className="mb-12 flex items-center justify-between gap-4">
                <div>
                  <h2 className="mb-4 text-4xl font-bold">Destinos em Destaque</h2>
                  <p className="text-lg text-muted-foreground">Experiências escolhidas a dedo para quem ama viajar</p>
                </div>
                <Button asChild variant="outline" className="hidden md:inline-flex">
                  <Link to={storeRoutes.products}>
                    Ver Todos
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>
              <div ref={featuredRef} className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                {featured.map((product) => (
                  <div key={product.id}>
                    <TripCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="container mx-auto px-4 py-16 text-center">
          {recommended.length > 0 && (
            <>
              <h2 className="mb-4 text-4xl font-bold">Recomendados para Você</h2>
              <p className="mb-12 text-lg text-muted-foreground">Mais roteiros para conhecer</p>
              <div className="mb-12 grid grid-cols-1 gap-6 text-left md:grid-cols-2 lg:grid-cols-3">
                {recommended.map((product) => <TripCard key={product.id} product={product} />)}
              </div>
            </>
          )}
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link to={storeRoutes.products}>Descobrir Mais Roteiros</Link>
          </Button>
        </section>
      </main>
    </Layout>
  );
};

export default Home;
