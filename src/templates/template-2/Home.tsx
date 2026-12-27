import { ArrowRight, CreditCard, Mail, MessageCircle, Shield, Sparkles, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import { getFeatured } from "../helpers";
import ProductImage from "../shared/ProductImage";
import { useBrand } from "../shared/use-brand";
import { useReveal } from "../shared/use-reveal";
import type { HomeProps, StoreProduct } from "../types";
import Hero from "./components/Hero";
import ProductCard from "./components/ProductCard";
import SectionTitle from "./components/SectionTitle";
import Layout from "./Layout";

const BENEFITS = [
  { icon: Sparkles, label: "Produtos selecionados" },
  { icon: Truck, label: "Entrega combinada" },
  { icon: Shield, label: "Compra segura" },
  { icon: CreditCard, label: "Pagamento facilitado" },
];

const SeeAll = () => (
  <Button variant="ghost" asChild className="group rounded-full">
    <Link to={storeRoutes.products} className="flex items-center gap-2">
      Ver Todos
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
    </Link>
  </Button>
);

const ProductGrid = ({ products }: { products: StoreProduct[] }) => {
  const ref = useReveal<HTMLDivElement>(":scope > *", products.length);
  return (
    <div ref={ref} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <div key={product.id}>
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
};

const Home = ({ banners, categories, brands, products }: HomeProps) => {
  const { email, whatsappUrl } = useBrand();
  const whatsapp = whatsappUrl("Olá! Vim pela loja e gostaria de tirar uma dúvida.");
  const featured = getFeatured(products, 8);
  const latest = products.filter((product) => !featured.includes(product)).slice(0, 4);

  const benefitsRef = useReveal<HTMLDivElement>(":scope > *");
  const categoriesRef = useReveal<HTMLDivElement>(":scope > *", categories.length);
  const brandsRef = useReveal<HTMLDivElement>(":scope > *", brands.length);

  const stats = [
    { value: products.length < 50 ? products.length : "50+", label: "Produtos" },
    { value: categories.length, label: "Categorias" },
    { value: brands.length, label: "Marcas" },
  ];

  return (
    <Layout>
      <main className="flex-1">
        <Hero banners={banners} />

        <section className="border-y border-border bg-muted/50 py-8">
          <div className="container">
            <div ref={benefitsRef} className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {BENEFITS.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center justify-center gap-3 py-3">
                  <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                  <span className="text-sm font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {categories.length > 0 && (
          <section className="py-20">
            <div className="container">
              <SectionTitle eyebrow="Explore" title="Categorias" />
              <div ref={categoriesRef} className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
                {categories.map((category) => (
                  <Link key={category.id} to={storeRoutes.productsBy({ category: category.id })} className="group">
                    <div className="relative overflow-hidden rounded-3xl bg-card shadow-soft transition-all duration-500 hover:-translate-y-3 hover:shadow-lift">
                      <div className="aspect-square overflow-hidden">
                        <ProductImage
                          src={category.image}
                          alt=""
                          className="transition-transform duration-700 group-hover:scale-110"
                        />
                      </div>
                      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent p-5">
                        <p className="text-lg font-semibold tracking-wide text-primary-foreground">{category.name}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <section className="bg-muted/30 py-20">
            <div className="container">
              <SectionTitle eyebrow="Seleção Especial" title="Em Destaque" action={<SeeAll />} />
              <ProductGrid products={featured} />
            </div>
          </section>
        )}

        {products.length > 0 && (
          <section className="bg-primary py-16 text-primary-foreground">
            <div className="container grid grid-cols-3 gap-8 text-center">
              {stats.map(({ value, label }) => (
                <div key={label} className="space-y-2">
                  <p className="text-4xl font-bold md:text-5xl">{value}</p>
                  <p className="font-medium text-primary-foreground/80">{label}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {brands.length > 0 && (
          <section className="bg-muted/20 py-20">
            <div className="container">
              <SectionTitle eyebrow="Trabalhamos com as melhores" title="Marcas Parceiras" />
              <div ref={brandsRef} className="mx-auto grid max-w-5xl grid-cols-2 gap-8 md:grid-cols-4">
                {brands.slice(0, 8).map((brand) => (
                  <Link
                    key={brand.id}
                    to={storeRoutes.productsBy({ brand: brand.id })}
                    className="group flex min-h-28 flex-col items-center justify-center gap-3 rounded-3xl border border-border/50 bg-card p-8 text-center transition-all duration-500 hover:-translate-y-2 hover:border-primary/30 hover:shadow-soft"
                  >
                    {brand.image && (
                      <img
                        src={brand.image}
                        alt=""
                        loading="lazy"
                        className="h-10 w-auto object-contain opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                      />
                    )}
                    <span className="font-semibold text-muted-foreground group-hover:text-foreground">{brand.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {latest.length > 0 && (
          <section className="py-20">
            <div className="container">
              <SectionTitle eyebrow="Recém Chegados" title="Novidades" action={<SeeAll />} />
              <ProductGrid products={latest} />
            </div>
          </section>
        )}

        {(whatsapp || email) && (
          <section className="bg-muted/30 py-20">
            <div className="container max-w-2xl text-center">
              <p className="mb-3 text-sm font-medium uppercase tracking-[0.3em] text-muted-foreground">Fale Conosco</p>
              <h2 className="mb-8 text-4xl font-bold md:text-5xl">Entre em Contato</h2>
              <p className="mb-10 text-lg text-muted-foreground">
                Dúvidas sobre produtos, entregas ou trocas? Estamos aqui para ajudar!
              </p>
              <div className="flex flex-col justify-center gap-4 sm:flex-row">
                {whatsapp && (
                  <Button size="lg" asChild className="rounded-full px-8">
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="mr-2 h-5 w-5" aria-hidden />
                      WhatsApp
                    </a>
                  </Button>
                )}
                {email && (
                  <Button size="lg" variant="outline" asChild className="rounded-full px-8">
                    <a href={`mailto:${email}`}>
                      <Mail className="mr-2 h-5 w-5" aria-hidden />
                      E-mail
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
};

export default Home;
