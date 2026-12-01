import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Heart, Share2, ChevronLeft, ChevronRight, Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VehicleCard from "@/components/VehicleCard";
import ProposalForm from "@/components/ProposalForm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import gsap from "gsap";
import { dashboardApi } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/utils";
import { useAnalytics } from "@/lib/ga";
import { useFacebookPixel } from "@/lib/fb";
import { toast } from "@/components/ui/sonner";

type VehicleModel = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
};

type VehicleBrand = {
  id: string;
  name: string;
  slug?: string;
  image?: string | null;
  description?: string | null;
  created_at: string;
  updated_at: string;
};

type VehicleTag = {
  id: string;
  product_id: string;
  tag_id: string;
  tag?: {
    id: string;
    name: string;
    created_at: string;
    updated_at: string;
  } | null;
};

type VehicleCharacteristic = {
  id: string;
  product_id: string;
  characteristic_id: string;
  value: string;
  characteristic?: {
    id: string;
    name: string;
    is_required: boolean;
    is_search: boolean;
    created_at: string;
    updated_at: string;
  } | null;
};

type VehicleAttachment = {
  id: string;
  product_id: string;
  attachement_id: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  attachement?: {
    id: string;
    type: string;
    media_url: string;
    thumbnail: string | null;
    created_at: string;
    updated_at: string;
  } | null;
};

type RelatedProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | null;
  special_price: number | null;
  options: string[] | null;
  model_id: string | null;
  brand_id: string | null;
  created_at: string;
  updated_at: string;
  product_attachements?: VehicleAttachment[] | null;
};

type Vehicle = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | null;
  special_price: number | null;
  options: string[] | null;
  model_id: string | null;
  brand_id: string | null;
  created_at: string;
  updated_at: string;
  brand: VehicleBrand | null;
  model: VehicleModel | null;
  tags?: VehicleTag[] | null;
  characteristics?: VehicleCharacteristic[] | null;
  product_attachements?: VehicleAttachment[] | null;
  product_related?: { related_product?: RelatedProduct | null }[] | null;
  year?: string | number | null;
  km?: string | number | null;
  transmission?: string | null;
  fuel?: string | null;
};

const VehicleDetails = () => {
  const { id: slug } = useParams();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const pageRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const [related, setRelated] = useState<RelatedProduct[]>([]);
  const { trackEvent } = useFacebookPixel();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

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

  useEffect(() => {
    const fetchVehicle = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const response = await dashboardApi.getProductBySlug(slug);
        const data = response.data?.data;
        if (data) {
          setVehicle(data);
          const rel = (data.product_related || [])
            .map((pr: { related_product?: RelatedProduct | null }) => pr.related_product)
            .filter(Boolean) as RelatedProduct[];
          setRelated(rel);
          
          // Enviar parâmetros customizados adicionais
          if (window.gtag) {
            window.gtag('event', 'view_product', {
              product_id: data.id.toString(),
              product_name: data.slug || data.name
            });
          }
          if (window.fbq) {
            window.fbq('track', 'ViewContent', {
              content_ids: [data.id.toString()],
              content_name: data.slug || data.name
            });
          }
        } else {
          setVehicle(null);
        }
      } catch (error) {
        console.error("Erro ao carregar veículo", error);
        setVehicle(null);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicle();
  }, [slug]);

  const vehicleImages = useMemo(
    () =>
      vehicle?.product_attachements
        ?.map((att: any) => att.attachement?.media_url)
        .filter(Boolean) || [],
    [vehicle]
  );

  const resolvedImages = useMemo(
    () => vehicleImages.map((url: string) => resolveMediaUrl(url)).filter(Boolean),
    [vehicleImages]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 pt-32 text-center">
          <p>Carregando...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 pt-32 text-center">
          <h1 className="text-2xl font-bold mb-4">Veículo não encontrado</h1>
          <Link to="/vehicles">
            <Button>Voltar para Veículos</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const nextImage = () => {
    if (!resolvedImages.length) return;
    setCurrentImageIndex((prev) =>
      prev === resolvedImages.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    if (!resolvedImages.length) return;
    setCurrentImageIndex((prev) =>
      prev === 0 ? resolvedImages.length - 1 : prev - 1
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

  console.log(vehicle);
  

  return (
    <div ref={pageRef} className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 pt-32 pb-16">
        {/* Breadcrumb */}
        <div className="breadcrumb mb-6">
          <Link
            to="/vehicles"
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
                {resolvedImages.length > 0 ? (
                  <img
                    src={resolvedImages[currentImageIndex]}
                    alt={vehicle.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    Sem imagem
                  </div>
                )}
                {resolvedImages.length > 1 && (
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
              {resolvedImages.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {resolvedImages.map((img: string, index: number) => (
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
                        alt={`${vehicle.name} - ${index + 1}`}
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
                    {vehicle.name}
                  </h1>
                  <div className="flex gap-2 flex-wrap mb-2">
                    {(vehicle.tags || []).map((t: any) => (
                      <Badge key={t.tag_id} variant="secondary">
                        {t.tag?.name}
                      </Badge>
                    ))}
                  </div>
                  <div className="text-muted-foreground flex items-center gap-2">
                    {vehicle.model?.name && <Badge variant="secondary">{vehicle.model.name}</Badge>}
                    {vehicle.brand?.name && <Badge variant="secondary">{vehicle.brand.name}</Badge>}
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-4 mb-4">
                <p className="text-3xl font-bold text-primary mb-2">
                  {vehicle.price ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(vehicle.price) : "Sob consulta"}
                </p>
              </div>

              {/* Quick Specs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {
                  vehicle.characteristics.find(item => item.characteristic.name === "Ano") && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Ano</p>
                      <p className="font-semibold">{vehicle.characteristics.find(item => item.characteristic.name === "Ano").value}</p>
                    </div>
                  )
                }
                {
                  vehicle.characteristics.find(item => item.characteristic.name === "Quilometragem") && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Quilometragem</p>
                      <p className="font-semibold">{vehicle.characteristics.find(item => item.characteristic.name === "Quilometragem").value}</p>
                    </div>
                  )
                }
                 {
                  vehicle.characteristics.find(item => item.characteristic.name === "Câmbio") && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Câmbio</p>
                      <p className="font-semibold">{vehicle.characteristics.find(item => item.characteristic.name === "Câmbio").value}</p>
                    </div>
                  )
                }
                {
                  vehicle.characteristics.find(item => item.characteristic.name === "Combustível") && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Combustível</p>
                      <p className="font-semibold">{vehicle.characteristics.find(item => item.characteristic.name === "Combustível").value}</p>
                    </div>
                  )
                }
                {
                  vehicle.characteristics.find(item => item.characteristic.name === "Cor") && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Cor</p>
                      <p className="font-semibold">{vehicle.characteristics.find(item => item.characteristic.name === "Cor").value}</p>
                    </div>
                  )
                }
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
                  {vehicle.description}
                </p>
              </TabsContent>

              <TabsContent value="specs" className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(vehicle.characteristics || []).map((char: any) => (
                    <div
                      key={char.id}
                      className="flex justify-between py-2 border-b border-border"
                    >
                      <span className="text-muted-foreground">{char.characteristic?.name}</span>
                      <span className="font-medium">{char.value}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="features" className="p-6">
                {Array.isArray(vehicle.options) && vehicle.options.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {vehicle.options.map((feature: string) => (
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
                vehicleName={vehicle.name}
                vehiclePrice={vehicle.price}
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
                  id={item.slug}
                  name={item.name}
                  price={item.price ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price) : "Sob consulta"}
                  images={
                    item.product_attachements?.[0]?.attachement?.media_url
                      ? resolveMediaUrl(item.product_attachements[0].attachement.media_url)
                      : ""
                  }
                  featured={false}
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

      <Footer />
    </div>
  );
};

export default VehicleDetails;
