import { useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import { discountPercent, formatPrice, isFeatured, visibleOptions } from "../helpers";
import ProductGallery from "../shared/ProductGallery";
import { tripDetails } from "../shared/trip-details";
import type { ProductDetailProps } from "../types";
import BookingModal from "./components/BookingModal";
import TripCard from "./components/TripCard";
import Layout from "./Layout";
import { CTA_BUTTON } from "./styles";

const ProductDetail = ({ product, related, loading }: ProductDetailProps) => {
  const [bookingOpen, setBookingOpen] = useState(false);

  if (loading || !product) {
    return (
      <Layout>
        <main className="container mx-auto flex-1 px-4 py-24 text-center">
          {loading ? (
            <p className="text-muted-foreground">Carregando...</p>
          ) : (
            <>
              <h1 className="mb-4 text-3xl font-bold">Viagem não encontrada</h1>
              <Button asChild>
                <Link to={storeRoutes.products}>Voltar para Viagens</Link>
              </Button>
            </>
          )}
        </main>
      </Layout>
    );
  }

  const included = visibleOptions(product);

  return (
    <Layout>
      <main className="container mx-auto flex-1 px-4 py-8">
        <Button asChild variant="ghost" className="mb-6">
          <Link to={storeRoutes.products}>
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden />
            Voltar para Viagens
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <ProductGallery product={product} className="h-96 rounded-xl md:h-[500px]" />

            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                {product.categories.map(({ id, name }) => <Badge key={id}>{name}</Badge>)}
                {product.brand && <Badge variant="outline">{product.brand}</Badge>}
                {isFeatured(product) && <Badge className="bg-gradient-cta text-white">Destaque</Badge>}
              </div>
              <h1 className="text-3xl font-bold md:text-4xl">{product.name}</h1>
            </div>

            {product.characteristics.length > 0 && (
              <dl className="grid gap-4 border-y py-6 sm:grid-cols-3">
                {tripDetails(product).map(({ id, name, value, icon: Icon }) => (
                  <div key={id} className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-sm text-muted-foreground">{name}</dt>
                      <dd className="break-words font-semibold">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}

            {product.description && (
              <div>
                <h2 className="mb-4 text-2xl font-bold">Descrição</h2>
                <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>
              </div>
            )}

            {included.length > 0 && (
              <div>
                <h2 className="mb-4 text-2xl font-bold">O que está incluído</h2>
                <ul className="space-y-2">
                  {included.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="lg:col-span-1">
            <div className="rounded-lg border bg-card p-6 shadow-soft lg:sticky lg:top-20">
              {discountPercent(product) > 0 && (
                <p className="text-sm text-muted-foreground line-through">De {formatPrice(product.price)}</p>
              )}
              <p className="mb-6 text-3xl font-bold text-primary">{formatPrice(product.finalPrice)}</p>
              <Button size="lg" className={`w-full ${CTA_BUTTON}`} onClick={() => setBookingOpen(true)}>
                Reservar Agora
              </Button>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                A equipe confirma datas, vagas e pagamento com você.
              </p>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-8 text-3xl font-bold">Viagens Relacionadas</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 3).map((item) => <TripCard key={item.id} product={item} />)}
            </div>
          </section>
        )}
      </main>
      <BookingModal product={product} open={bookingOpen} onOpenChange={setBookingOpen} />
    </Layout>
  );
};

export default ProductDetail;
