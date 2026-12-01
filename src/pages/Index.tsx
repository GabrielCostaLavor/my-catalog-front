import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Star, Shield, Clock, ThumbsUp, ChevronLeft, ChevronRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VehicleCard from "@/components/VehicleCard";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dashboardApi } from "@/lib/api";
import { buildWhatsappUrl, resolveMediaUrl } from "@/lib/utils";
import { usePlatformInfo } from "@/hooks/usePlatformInfo";
import { IProduct } from "@/lib/types/api";
import { useAnalytics } from "@/lib/ga";
import { useFacebookPixel } from "@/lib/fb";

gsap.registerPlugin(ScrollTrigger);

const ALL_CATEGORIES = "ALL";

type HomeVehicle = {
  id: string;
  slug?: string;
  name: string;
  price: string;
  year: string;
  km: string;
  transmission: string;
  fuel: string;
  location: string;
  images: string[] | string;
  featured?: boolean;
  categoryIds: string[];
};

const mapProductsToVehicles = (products: IProduct[]): HomeVehicle[] => {
  const getCharValue = (product: IProduct, target: string) =>
    product.characteristics?.find(
      (c) => c.characteristic?.name?.toLowerCase() === target.toLowerCase(),
    )?.value || "";

  return (products || []).map((product) => {
    const priceBase = product.special_price ?? product.price;
    const priceValue = typeof priceBase === "number" ? priceBase : Number(priceBase) || 0;
    const year = getCharValue(product, "Ano");
    const km = getCharValue(product, "Quilometragem");
    const transmission = getCharValue(product, "Câmbio");
    const fuel = getCharValue(product, "Combustível");
    const attachment =
      product.product_attachements?.find((att) => att.is_default)?.attachement?.media_url ??
      product.product_attachements?.[0]?.attachement?.media_url ??
      "";
    const categoryIds = (product.categories || [])
      .map((cat) => cat.category_id || cat.category?.id)
      .filter(Boolean) as string[];

    return {
      id: product.slug || product.id,
      slug: product.slug || product.id,
      name: product.name,
      price: priceValue ? `R$ ${priceValue.toLocaleString("pt-BR")}` : "Sob consulta",
      year: year || "—",
      km: km || "—",
      transmission: transmission || "—",
      fuel: fuel || "—",
      location: product.brand?.name || "Disponível",
      images: resolveMediaUrl(attachment),
      featured: product.options?.includes("featured"),
      categoryIds,
    };
  });
};

const Index = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES);
  const [featuredPage, setFeaturedPage] = useState(1);
  const featuredPageSize = 6;
  const [banners, setBanners] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [vehicles, setVehicles] = useState<HomeVehicle[]>([]);
  const { info: platformInfo } = usePlatformInfo();
  const { isAnalyticsActive, trackPageView } = useAnalytics();
  const { isPixelActive, trackPageView: fbTrackPageView } = useFacebookPixel();

  //GA e Facebook Pixel
  const trackUnifiedPageView = (path: string, title?: string) => {
    if (isAnalyticsActive) trackPageView(path, title);
    if (isPixelActive) fbTrackPageView(path);
  };

  useEffect(() => {
    trackUnifiedPageView("/", "Home");
  }, [isAnalyticsActive, isPixelActive]);

  useEffect(() => {
    // Hero Animation
    if (heroRef.current) {
      const tl = gsap.timeline();
      tl.from(heroRef.current.querySelector(".hero-title"), {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
      })
        .from(
          heroRef.current.querySelector(".hero-subtitle"),
          {
            y: 30,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.5"
        )
        .from(
          heroRef.current.querySelector(".hero-cta"),
          {
            y: 20,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.4"
        );
    }

    // Features Animation
    if (featuresRef.current) {
      const features = featuresRef.current.querySelectorAll(".feature-card");
      gsap.from(features, {
        scrollTrigger: {
          trigger: featuresRef.current,
          start: "top 80%",
        },
        y: 50,
        opacity: 0,
        duration: 0.6,
        stagger: 0.2,
        ease: "power2.out",
      });
    }

    // Section titles animation
    const sectionTitles = document.querySelectorAll(".section-title");
    sectionTitles.forEach((title) => {
      gsap.from(title, {
        scrollTrigger: {
          trigger: title,
          start: "top 85%",
        },
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
      });
    });

    // Categories animation
    if (categoriesRef.current) {
      const categoryCards = categoriesRef.current.querySelectorAll(".category-card");
      gsap.from(categoryCards, {
        scrollTrigger: {
          trigger: categoriesRef.current,
          start: "top 80%",
        },
        scale: 0.9,
        opacity: 0,
        duration: 0.5,
        stagger: 0.15,
        ease: "back.out(1.7)",
      });
    }
  }, []);

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const [bannerRes, categoryRes, brandRes] = await Promise.all([
          dashboardApi.getPublicBanners(),
          dashboardApi.getPublicCategories(),
          dashboardApi.getPublicBrands(),
        ]);

        const bannerData = bannerRes.data?.data ?? [];
        setBanners(bannerData);

        const categoryData = (categoryRes.data?.data ?? []).map((cat: any) => ({
          id: cat.id,
          name: cat.name,
          image: cat.image,
          count: cat._count?.products ?? 0,
        }));
        setCategories(categoryData);

        const brandData = (brandRes.data?.data ?? []).map((brand: any) => ({
          id: brand.id,
          name: brand.name,
          image: brand.image,
          count: brand._count?.products ?? 0,
        }));
        setBrands(brandData);
      } catch (error) {
        console.error("Erro ao carregar dados públicos", error);
      }
    };

    fetchPublicData();
  }, []);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const response = await dashboardApi.getProducts({ page: 1, limit: 50 });
        const data = response.data?.data ?? {};
        const items = (data as any).items ?? (data as any) ?? [];
        setVehicles(mapProductsToVehicles(items as IProduct[]));
      } catch (error) {
        console.error("Erro ao carregar veículos", error);
      }
    };

    fetchVehicles();
  }, []);

  const filteredVehicles =
    selectedCategory === ALL_CATEGORIES
      ? vehicles
      : vehicles.filter((v) => v.categoryIds?.includes(selectedCategory));

  const featuredPaginated = filteredVehicles.slice(
    (featuredPage - 1) * featuredPageSize,
    featuredPage * featuredPageSize,
  );
  const featuredTotalPages = Math.max(1, Math.ceil(filteredVehicles.length / featuredPageSize));

  const currentBanner = banners[currentBannerIndex];
  const currentBannerUrl = currentBanner?.media_url
    ? resolveMediaUrl(currentBanner.media_url)
    : null;

  const faqItems = [
    {
      question: "Como funciona o processo de compra?",
      answer: "O processo é simples: você escolhe o veículo, faz uma proposta, nossa equipe entra em contato para negociar as condições de pagamento, realizamos a vistoria final e preparamos toda a documentação para a transferência. Todo o processo leva em média 48 horas."
    },
    {
      question: "Os veículos têm garantia?",
      answer: "Sim! Todos os nossos veículos incluem garantia de 3 meses para motor e câmbio. Também oferecemos planos de garantia estendida de até 2 anos com cobertura completa."
    },
    {
      question: "Posso fazer test drive antes de comprar?",
      answer: "Com certeza! Agende seu test drive pelo WhatsApp ou telefone. Recomendamos agendar com antecedência para garantir a disponibilidade do veículo desejado."
    },
    {
      question: "Quais formas de pagamento são aceitas?",
      answer: "Aceitamos pagamento à vista com desconto especial, financiamento bancário com as melhores taxas do mercado, consórcio contemplado e também aceitamos seu veículo usado como parte do pagamento."
    },
    {
      question: "Vocês aceitam veículo usado como parte de pagamento?",
      answer: "Sim! Fazemos avaliação do seu veículo usado e aceitamos como parte do pagamento. Nossa equipe faz uma avaliação justa baseada na tabela FIPE e no estado do veículo."
    },
    {
      question: "Os veículos passam por vistoria?",
      answer: "Todos os nossos veículos passam por uma rigorosa vistoria de 150 pontos antes de serem disponibilizados para venda. Isso inclui checagem mecânica completa, elétrica, funilaria, documentação e histórico do veículo."
    },
    {
      question: "Como é feita a entrega do veículo?",
      answer: "Após a aprovação do financiamento e assinatura do contrato, realizamos a entrega em até 48 horas. O veículo é entregue higienizado, com tanque cheio e toda a documentação necessária."
    },
    {
      question: "Posso vender meu veículo para vocês?",
      answer: "Sim! Compramos veículos de todas as marcas e modelos. Entre em contato conosco pelo WhatsApp com fotos e informações do seu veículo para receber uma proposta."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative h-[600px] md:h-[700px] flex items-center justify-center mt-20 overflow-hidden"
      >
        <div className="absolute inset-0">
          {currentBanner ? (
            currentBanner.type === "video" ? (
              <video
                src={currentBannerUrl || ""}
                className="h-full w-full object-cover"
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <div
                className="h-full w-full bg-cover bg-center banner-image"
                style={{
                  backgroundImage: currentBannerUrl
                    ? `url(${currentBannerUrl})`
                    : undefined,
                }}
              >
                {currentBannerUrl && (
                  <img src={currentBannerUrl} alt="" className="object-cover w-full h-full"/>
                )}
              </div>
            )
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slate-900 to-slate-800" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/70" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center space-y-6">
          <h1 className="hero-title text-4xl md:text-6xl font-bold text-white">
            {currentBanner?.title || "Encontre o veículo dos seus sonhos"}
          </h1>
          <p className="hero-subtitle text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
            {currentBanner?.description ||
              "Mais de 15 anos oferecendo veículos seminovos com qualidade garantida e as melhores condições de pagamento."}
          </p>
          <div className="hero-cta flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to={currentBanner?.link || "/vehicles"}>
              <Button size="lg" className="bg-gradient-accent text-lg px-8">
                Ver Todos os Veículos
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/google-tag-manager">
              <Button
                variant="outline"
                size="lg"
                className="border-white/60 bg-white/10 text-white hover:bg-white/20"
              >
                Google Tag Manager
              </Button>
            </Link>
          </div>

          {banners.length > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="bg-white/10 border-white/20 text-white"
                onClick={() =>
                  setCurrentBannerIndex(
                    (prev) => (prev - 1 + banners.length) % banners.length
                  )
                }
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex gap-2">
                {banners.map((banner, index) => (
                  <button
                    key={banner.id}
                    onClick={() => setCurrentBannerIndex(index)}
                    className={`h-2 w-2 rounded-full ${
                      currentBannerIndex === index
                        ? "bg-white"
                        : "bg-white/40"
                    }`}
                  />
                ))}
              </div>
              <Button
                variant="outline"
                size="icon"
                className="bg-white/10 border-white/20 text-white"
                onClick={() =>
                  setCurrentBannerIndex((prev) => (prev + 1) % banners.length)
                }
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="py-16 container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="feature-card bg-card p-6 rounded-xl shadow-card border border-border text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Garantia Inclusa</h3>
            <p className="text-sm text-muted-foreground">
              Todos os veículos com garantia e revisão completa
            </p>
          </div>

          <div className="feature-card bg-card p-6 rounded-xl shadow-card border border-border text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <ThumbsUp className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Qualidade Aprovada</h3>
            <p className="text-sm text-muted-foreground">
              Veículos selecionados e vistoriados por especialistas
            </p>
          </div>

          <div className="feature-card bg-card p-6 rounded-xl shadow-card border border-border text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Entrega Rápida</h3>
            <p className="text-sm text-muted-foreground">
              Documentação ágil e entrega em até 48h
            </p>
          </div>

          <div className="feature-card bg-card p-6 rounded-xl shadow-card border border-border text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Avaliação 5 Estrelas</h3>
            <p className="text-sm text-muted-foreground">
              Mais de 2.000 clientes satisfeitos
            </p>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" ref={categoriesRef} className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <h2 className="section-title text-3xl md:text-4xl font-bold text-center mb-4">
            Explore por <span className="text-primary">Categoria</span>
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Encontre o veículo perfeito para suas necessidades. Oferecemos desde carros e motos até barcos e veículos especiais.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <div
                key={category.id || category.name}
                className="category-card group cursor-pointer"
                onClick={() => {
                  setSelectedCategory(category.id || ALL_CATEGORIES);
                  setFeaturedPage(1);
                  document.getElementById("featured-vehicles")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <div className="relative overflow-hidden rounded-xl bg-card border border-border hover:border-primary transition-all duration-300 hover:shadow-lg">
                  <div className="aspect-square relative">
                    <img 
                      src={
                        category.image
                          ? resolveMediaUrl(category.image)
                          : "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=900&q=80"
                      }
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                      <h3 className="font-bold text-sm mb-1">{category.name}</h3>
                      <p className="text-xs opacity-90">{category.count} disponíveis</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Vehicles */}
      <section id="featured-vehicles" className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8">
            <h2 className="section-title text-3xl md:text-4xl font-bold mb-4 md:mb-0">
              Veículos em <span className="text-primary">Destaque</span>
            </h2>
            <div className="flex gap-2 flex-wrap justify-center">
              <Button
                variant={selectedCategory === ALL_CATEGORIES ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setSelectedCategory(ALL_CATEGORIES);
                  setFeaturedPage(1);
                }}
              >
                Todos
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id || cat.name}
                  variant={selectedCategory === cat.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setSelectedCategory(cat.id || ALL_CATEGORIES);
                    setFeaturedPage(1);
                  }}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPaginated.map((vehicle, index) => {
              const { categoryIds: _categoryIds, ...cardProps } = vehicle;
              return <VehicleCard key={vehicle.id} {...cardProps} index={index} />;
            })}
          </div>
          <div className="flex justify-center items-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              disabled={featuredPage === 1}
              onClick={() => setFeaturedPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <span className="text-sm text-muted-foreground">
              Página {featuredPage} de {featuredTotalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={featuredPage >= featuredTotalPages}
              onClick={() => setFeaturedPage((p) => Math.min(featuredTotalPages, p + 1))}
            >
              Próxima
            </Button>
          </div>
          <div className="text-center mt-10">
            <Link to="/vehicles">
              <Button size="lg" className="bg-gradient-accent">
                Ver Todos os Veículos
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Brands Section */}
      {/* <section className="py-16 bg-secondary/20">
        <div className="container mx-auto px-4">
          <h2 className="section-title text-3xl md:text-4xl font-bold text-center mb-4">
            Marcas em <span className="text-primary">Destaque</span>
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            As principais montadoras estão em nosso catálogo. Explore as marcas com maior variedade de veículos.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {brands.map((brand) => (
              <div
                key={brand.id}
                className="group cursor-pointer rounded-xl border border-border bg-card hover:border-primary transition-all duration-300 hover:shadow-lg"
              >
                <div className="aspect-square relative overflow-hidden rounded-t-xl">
                  <img
                    src={
                      brand.image
                        ? resolveMediaUrl(brand.image)
                        : "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={brand.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                </div>
                <div className="p-3 text-center">
                  <h3 className="font-semibold">{brand.name}</h3>
                  <p className="text-xs text-muted-foreground">{brand.count} veículos</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Stats Section */}
      <section className="py-16 bg-primary">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="text-primary-foreground">
              <p className="text-4xl md:text-5xl font-bold mb-2">15+</p>
              <p className="text-sm md:text-base opacity-90">Anos no Mercado</p>
            </div>
            <div className="text-primary-foreground">
              <p className="text-4xl md:text-5xl font-bold mb-2">2.000+</p>
              <p className="text-sm md:text-base opacity-90">Clientes Satisfeitos</p>
            </div>
            <div className="text-primary-foreground">
              <p className="text-4xl md:text-5xl font-bold mb-2">500+</p>
              <p className="text-sm md:text-base opacity-90">Veículos Vendidos/Ano</p>
            </div>
            <div className="text-primary-foreground">
              <p className="text-4xl md:text-5xl font-bold mb-2">100%</p>
              <p className="text-sm md:text-base opacity-90">Garantia e Qualidade</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="section-title text-3xl md:text-4xl font-bold text-center mb-12">
            Como <span className="text-primary">Funciona</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Escolha seu Veículo", desc: "Navegue pelo nosso catálogo e encontre o veículo ideal" },
              { step: "02", title: "Faça uma Proposta", desc: "Entre em contato e negocie as melhores condições" },
              { step: "03", title: "Test Drive", desc: "Agende e realize um test drive sem compromisso" },
              { step: "04", title: "Finalize a Compra", desc: "Documentação rápida e entrega em até 48h" }
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-xl mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <h2 className="section-title text-3xl md:text-4xl font-bold text-center mb-12">
            O Que Nossos <span className="text-primary">Clientes</span> Dizem
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Carlos Silva",
                rating: 5,
                text: "Excelente atendimento! Comprei minha Strada e estou muito satisfeito. Processo rápido e transparente.",
              },
              {
                name: "Maria Santos",
                rating: 5,
                text: "Melhor experiência de compra de veículo que já tive. Equipe super atenciosa e veículo impecável!",
              },
              {
                name: "João Oliveira",
                rating: 5,
                text: "Recomendo! Encontrei o SUV que procurava com preço justo e ótimas condições de pagamento.",
              },
            ].map((testimonial, index) => (
              <div
                key={index}
                className="bg-card p-6 rounded-xl shadow-card border border-border hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4 italic">
                  "{testimonial.text}"
                </p>
                <p className="font-semibold">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="section-title text-3xl md:text-4xl font-bold text-center mb-4">
            Perguntas <span className="text-primary">Frequentes</span>
          </h2>
          <p className="text-center text-muted-foreground mb-12">
            Tire suas dúvidas sobre nossos serviços e processo de compra
          </p>
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-border">
                <AccordionTrigger className="text-left hover:text-primary">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-10 text-center p-6  rounded-xl">
            <p className="text-muted-foreground mb-4">
              Ainda tem dúvidas? Entre em contato conosco!
            </p>
            <Button
              onClick={() => {
                const url = buildWhatsappUrl(
                  platformInfo?.contactPhone || "",
                  "Olá! Gostaria de tirar algumas dúvidas."
                );
                if (url) {
                  window.open(url, "_blank");
                }
              }}
              disabled={!platformInfo?.contactPhone}
            >
              Falar no WhatsApp
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
