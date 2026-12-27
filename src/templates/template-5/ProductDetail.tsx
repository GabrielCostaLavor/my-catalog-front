import { ArrowLeft, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { storeRoutes } from "@/shared/lib/store-routes";
import { discountPercent, formatPrice, isFeatured, visibleOptions } from "../helpers";
import ProductGallery from "../shared/ProductGallery";
import { tripDetails } from "../shared/trip-details";
import { useBrand } from "../shared/use-brand";
import type { ProductDetailProps } from "../types";
import TripCard from "./components/TripCard";
import Layout from "./Layout";

const ProductDetail = ({ product, related, loading }: ProductDetailProps) => {
  const { whatsappUrl } = useBrand();

  if (loading || !product) {
    return (
      <Layout>
        <main className="flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
          {loading ? (
            <p className="text-muted-foreground">Carregando...</p>
          ) : (
            <>
              <h1 className="text-4xl font-bold">Roteiro não encontrado</h1>
              <Button asChild>
                <Link to={storeRoutes.products}>Voltar para Roteiros</Link>
              </Button>
            </>
          )}
        </main>
      </Layout>
    );
  }

  const details = tripDetails(product);
  const features = visibleOptions(product);
  const booking = whatsappUrl(`Olá! Quero reservar: ${product.name} (${formatPrice(product.finalPrice)})`);
  const question = whatsappUrl(`Olá! Gostaria de mais informações sobre: ${product.name}`);

  return (
    <Layout>
      <main className="container mx-auto flex-1 px-4 py-8">
        <Button asChild variant="outline" className="mb-6">
          <Link to={storeRoutes.products}>
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden />
            Voltar
          </Link>
        </Button>

        <div className="mb-8 animate-store-fade-in">
          <ProductGallery product={product} className="h-[360px] rounded-2xl md:h-[500px]" />
          <div className="mt-6 flex flex-wrap gap-2">
            {isFeatured(product) && <Badge className="bg-accent text-accent-foreground">Destaque</Badge>}
            {product.categories.map(({ id, name }) => <Badge key={id} variant="outline">{name}</Badge>)}
          </div>
          <h1 className="mt-3 text-4xl font-bold md:text-5xl">{product.name}</h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="min-w-0 space-y-8 lg:col-span-2">
            {product.description && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="mb-4 text-3xl font-bold">Sobre o Roteiro</h2>
                  <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>
                </CardContent>
              </Card>
            )}
            {features.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="mb-4 text-3xl font-bold">O Que Está Incluído</h2>
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3 rounded-lg bg-muted p-4 font-medium">
                        <Check className="h-5 w-5 shrink-0 text-secondary" aria-hidden />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          <aside className="lg:col-span-1">
            <Card className="shadow-lift lg:sticky lg:top-24">
              <CardContent className="p-6">
                {discountPercent(product) > 0 && (
                  <p className="text-muted-foreground line-through">{formatPrice(product.price)}</p>
                )}
                <p className="mb-6 text-4xl font-bold text-primary">{formatPrice(product.finalPrice)}</p>

                {details.length > 0 && (
                  <dl className="mb-6 space-y-2 rounded-lg bg-muted p-4">
                    {details.map(({ id, name, value }) => (
                      <div key={id} className="flex items-start justify-between gap-4">
                        <dt className="font-semibold">{name}</dt>
                        <dd className="text-right text-muted-foreground">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {booking && question ? (
                  <>
                    <Button asChild size="lg" className="mb-3 w-full bg-accent py-6 text-lg text-accent-foreground hover:bg-accent/90">
                      <a href={booking} target="_blank" rel="noopener noreferrer">Reservar Agora</a>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                      <a href={question} target="_blank" rel="noopener noreferrer">Tirar uma Dúvida</a>
                    </Button>
                  </>
                ) : (
                  <p className="text-center text-sm text-muted-foreground">Entre em contato com a loja para reservar.</p>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-8 text-3xl font-bold">Você Também Pode Gostar</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 3).map((item) => <TripCard key={item.id} product={item} />)}
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
};

export default ProductDetail;
