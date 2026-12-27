import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Heart, Share2, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import gsap from "gsap";
import { toast } from "@/components/ui/sonner";
import { storeRoutes } from "@/shared/lib/store-routes";
import { formatPrice } from "../helpers";
import type { ProductDetailProps } from "../types";
import Layout from "./Layout";
import ProposalForm from "./components/ProposalForm";
import VehicleCard from "./components/VehicleCard";

/** Características em destaque, nesta ordem. */
const QUICK_SPECS = ["Ano", "Quilometragem", "Câmbio", "Combustível", "Cor"];

const ProductDetail = ({ product, related, loading }: ProductDetailProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pageRef.current) {
      gsap.from(pageRef.current.querySelector(".breadcrumb"), {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
      });
    }

    if (galleryRef.current) {
      gsap.from(galleryRef.current, {
        opacity: 0,
        scale: 0.95,
        duration: 0.8,
        ease: "power2.out",
      });
    }
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 pt-32 text-center">
          <p>Carregando...</p>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 pt-32 text-center">
          <h1 className="text-2xl font-bold mb-4">Veículo não encontrado</h1>
          <Link to={storeRoutes.products}>
            <Button>Voltar para Veículos</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const { images } = product;

  const nextImage = () => {
    if (!images.length) return;
    setCurrentImageIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    if (!images.length) return;
    setCurrentImageIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  const handleCopyLink = async () => {
    const url = window.location.href;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        toast.success("Link copiado");
        return;
      } catch (error) {
        console.error("Erro ao copiar link", error);
        toast.error("Não foi possível copiar o link");
      }
    }
    const textarea = document.createElement("textarea");
    textarea.value = url;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    if (copied) {
      toast.success("Link copiado");
    } else {
      toast.error("Não foi possível copiar o link");
    }
  };

  return (
    <Layout>
      <div ref={pageRef} className="container mx-auto px-4 pt-32 pb-16">
        {/* Breadcrumb */}
        <div className="breadcrumb mb-6">
          <Link
            to={storeRoutes.products}
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para Veículos
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Gallery and Info */}
          <div className="lg:col-span-2">
            {/* Image Gallery */}
            <div ref={galleryRef} className="mb-6">
              <div className="relative aspect-video bg-muted rounded-xl overflow-hidden mb-4">
                {images.length > 0 ? (
                  <img
                    src={images[currentImageIndex]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    Sem imagem
                  </div>
                )}
                {images.length > 1 && (
                  <>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-card/80 backdrop-blur-sm"
                      onClick={prevImage}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-card/80 backdrop-blur-sm"
                      onClick={nextImage}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </>
                )}
                <div className="absolute top-4 right-4 flex gap-2">
                  {/* <Button
                    size="icon"
                    variant="secondary"
                    className="rounded-full bg-card/80 backdrop-blur-sm"
                  >
                    <Heart className="w-4 h-4" />
                  </Button> */}
                  <Button
                    size="icon"
                    variant="secondary"
                    className="rounded-full bg-card/80 backdrop-blur-sm"
                    onClick={handleCopyLink}
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                        currentImageIndex === index
                          ? "border-primary"
                          : "border-transparent"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} - ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Vehicle Info */}
            <div className="bg-card rounded-xl p-6 shadow-card border border-border mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-2">
                    {product.name}
                  </h1>
                  <div className="flex gap-2 flex-wrap mb-2">
                    {product.tags.map((tag) => (
                      <Badge key={tag.id} variant="secondary">
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                  <div className="text-muted-foreground flex items-center gap-2">
                    {product.model && <Badge variant="secondary">{product.model}</Badge>}
                    {product.brand && <Badge variant="secondary">{product.brand}</Badge>}
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-4 mb-4">
                <p className="text-3xl font-bold text-primary mb-2">
                  {formatPrice(product.price)}
                </p>
              </div>

              {/* Quick Specs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {QUICK_SPECS.map((name) => {
                  const spec = product.characteristics.find((item) => item.name === name);
                  return (
                    spec && (
                      <div key={name}>
                        <p className="text-xs text-muted-foreground mb-1">{name}</p>
                        <p className="font-semibold">{spec.value}</p>
                      </div>
                    )
                  );
                })}
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="description" className="bg-card rounded-xl shadow-card border border-border">
              <TabsList className="w-full justify-start border-b rounded-none h-auto p-0">
                <TabsTrigger value="description" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                  Descrição
                </TabsTrigger>
                <TabsTrigger value="specs" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                  Especificações
                </TabsTrigger>
                <TabsTrigger value="features" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                  Opcionais
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="p-6">
                <p className="text-muted-foreground whitespace-pre-line">
                  {product.description}
                </p>
              </TabsContent>

              <TabsContent value="specs" className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {product.characteristics.map((char) => (
                    <div
                      key={char.id}
                      className="flex justify-between py-2 border-b border-border"
                    >
                      <span className="text-muted-foreground">{char.name}</span>
                      <span className="font-medium">{char.value}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="features" className="p-6">
                {product.options.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {product.options.map((feature) => (
                      <div key={feature} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-success flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Nenhum opcional cadastrado.</p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Proposal Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <ProposalForm
                vehicleName={product.name}
                vehiclePrice={formatPrice(product.price)}
              />
            </div>
          </div>
        </div>

        {/* Related Vehicles */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-8">
              Veículos <span className="text-primary">Similares</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item) => (
                <VehicleCard
                  key={item.id}
                  slug={item.slug}
                  name={item.name}
                  price={formatPrice(item.price)}
                  image={item.images[0] ?? ""}
                  year=""
                  km=""
                  fuel=""
                  transmission=""
                  location=""
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
};

export default ProductDetail;
