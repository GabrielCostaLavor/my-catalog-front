import { useEffect, useRef } from "react";
import { Calendar, Users, Car, ShieldCheck } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildWhatsappUrl } from "@/lib/utils";
import { usePlatformInfo } from "@/hooks/usePlatformInfo";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  {
    icon: Calendar,
    value: "15+",
    title: "Anos no Mercado",
    change: "Desde 2009",
    trend: "up" as const,
  },
  {
    icon: Users,
    value: "2.000+",
    title: "Clientes Satisfeitos",
    change: "E crescendo",
    trend: "up" as const,
  },
  {
    icon: Car,
    value: "500+",
    title: "Veículos Vendidos/Ano",
    change: "Anualmente",
    trend: "up" as const,
  },
  {
    icon: ShieldCheck,
    value: "100%",
    title: "Garantia e Qualidade",
    change: "Sempre",
    trend: "up" as const,
  },
];

const AboutUs = () => {
  const { info } = usePlatformInfo();
  const heroRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLElement>(null);

  const handleWhatsapp = () => {
    const url = buildWhatsappUrl(
      info?.contactPhone || "",
      "Olá! Gostaria de saber mais sobre os veículos."
    );
    if (url) {
      window.open(url, "_blank");
    }
  };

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
        );
    }

    // Stats Animation
    if (statsRef.current) {
      const statCards = statsRef.current.querySelectorAll(".stat-card");
      gsap.from(statCards, {
        scrollTrigger: {
          trigger: statsRef.current,
          start: "top 80%",
        },
        y: 50,
        opacity: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: "power2.out",
      });
    }

    // Content Animation
    if (contentRef.current) {
      gsap.from(contentRef.current, {
        scrollTrigger: {
          trigger: contentRef.current,
          start: "top 85%",
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
      });
    }

    // CTA Animation
    if (ctaRef.current) {
      gsap.from(ctaRef.current, {
        scrollTrigger: {
          trigger: ctaRef.current,
          start: "top 85%",
        },
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-12 md:py-20">
        {/* Page Title */}
        <div ref={heroRef} className="text-center mb-12" style={{ marginTop: "100px" }}>
          <h1 className="hero-title text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Sobre <span className="text-gradient">Nós</span>
          </h1>
          <p className="hero-subtitle text-muted-foreground max-w-2xl mx-auto">
            Conheça a história por trás da AutoPrime e nosso compromisso com você
          </p>
        </div>

        {/* Stats Grid */}
        <section ref={statsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {stats.map((stat) => (
            <div key={stat.title} className="stat-card">
              <StatCard
                icon={stat.icon}
                value={stat.value}
                title={stat.title}
                change={stat.change}
                trend={stat.trend}
              />
            </div>
          ))}
        </section>

        {/* Main Content */}
        <section ref={contentRef} className="max-w-4xl mx-auto">
          <div className="bg-card rounded-2xl border border-border p-8 md:p-12 shadow-card">
            <div className="prose prose-lg max-w-none">
              <p className="text-foreground leading-relaxed mb-6">
                Há mais de <span className="font-semibold text-primary">15 anos</span> no mercado, somos uma concessionária comprometida em oferecer a melhor experiência na compra e venda de veículos. Construímos nossa história com <span className="font-semibold">transparência, confiança e respeito</span> a cada cliente que passa por aqui.
              </p>

              <p className="text-foreground leading-relaxed mb-6">
                Ao longo dessa trajetória, já conquistamos mais de <span className="font-semibold text-primary">2.000 clientes satisfeitos</span>, resultado de um atendimento humanizado, negociação justa e foco total nas necessidades de quem procura o carro ideal.
              </p>

              <p className="text-foreground leading-relaxed mb-6">
                Com mais de <span className="font-semibold text-primary">500 veículos vendidos por ano</span>, nossa equipe trabalha diariamente para garantir um estoque diversificado, revisado e com procedência comprovada, oferecendo alternativas para todos os perfis e momentos da vida.
              </p>

              <p className="text-foreground leading-relaxed">
                E acima de tudo, prezamos por <span className="font-semibold text-primary">100% de garantia e qualidade</span>, desde a escolha do veículo até o pós-venda. Aqui, cada detalhe importa — porque entendemos que comprar um carro não é apenas um negócio, é uma escolha importante que merece segurança e confiança.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section ref={ctaRef} className="text-center mt-16">
          <h2 className="section-title text-2xl md:text-3xl font-bold text-foreground mb-4">
            Pronto para encontrar seu <span className="text-gradient">veículo ideal</span>?
          </h2>
          <p className="text-muted-foreground mb-8">
            Explore nosso catálogo ou entre em contato conosco
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild>
              <a href="/vehicles">Ver Veículos</a>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <a href="#contato"
                 onClick={info?.contactPhone ? handleWhatsapp : undefined}
              >
                Fale Conosco
              </a>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AboutUs;
