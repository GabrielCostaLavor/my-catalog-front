import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import SlideMedia from "../../shared/SlideMedia";
import { defaultSlide, useSlides } from "../../shared/use-slides";
import type { StoreBanner } from "../../types";
import hero1 from "../assets/hero-fashion-1.jpg";
import hero2 from "../assets/hero-fashion-2.jpg";
import hero3 from "../assets/hero-fashion-3.jpg";

const DEFAULT_SLIDES = [
  defaultSlide(hero1, "Nova Coleção", "Descubra as peças que vão definir seu estilo nesta temporada"),
  defaultSlide(hero2, "Estilo Urbano", "Looks casuais com personalidade para o dia a dia"),
  defaultSlide(hero3, "Coleção Verão", "Peças leves e confortáveis"),
];

const ARROW =
  "absolute top-1/2 hidden h-14 w-14 -translate-y-1/2 rounded-full border border-primary-foreground/20 text-primary-foreground backdrop-blur-sm hover:bg-primary-foreground/10 hover:text-primary-foreground sm:flex";

const Hero = ({ banners }: { banners: StoreBanner[] }) => {
  const { slides, current, goTo, next, previous } = useSlides(banners, DEFAULT_SLIDES, 6000);
  const slide = slides[current];
  const mediaRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        mediaRef.current,
        { opacity: 0, scale: 1.15, x: 50 },
        { opacity: 1, scale: 1, x: 0, duration: 1.4, ease: "power3.out" },
      );
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current.children,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.9, delay: 0.3, stagger: 0.15, ease: "power3.out" },
        );
      }
    });
    return () => context.revert();
  }, [slide.id]);

  return (
    <section className="relative mx-4 my-6 h-[600px] overflow-hidden rounded-3xl bg-foreground md:h-[700px]" aria-label="Destaques">
      <div ref={mediaRef} className="absolute inset-0">
        <SlideMedia slide={slide} className="object-top" />
        {(slide.title || slide.description) && (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 to-transparent" />
          </>
        )}
      </div>

      <div className="container relative flex h-full items-center sm:px-28">
        <div ref={contentRef} key={slide.id} className="max-w-2xl text-primary-foreground">
          {slide.title && (
            <h1 className="mb-6 text-5xl font-bold leading-[0.95] md:text-7xl">{slide.title}</h1>
          )}
          {slide.description && (
            <p className="mb-10 max-w-md text-lg leading-relaxed text-primary-foreground/90 md:text-xl">
              {slide.description}
            </p>
          )}
          <Button
            size="lg"
            asChild
            className="rounded-full bg-primary-foreground px-10 py-6 text-base font-semibold text-foreground transition-all duration-300 hover:scale-105 hover:bg-primary-foreground/90"
          >
            <Link to={slide.link}>Explorar</Link>
          </Button>
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3">
            {slides.map(({ id }, index) => (
              <button
                key={id}
                type="button"
                onClick={() => goTo(index)}
                className={`h-1 rounded-full transition-all duration-500 ${
                  index === current ? "w-12 bg-primary-foreground" : "w-4 bg-primary-foreground/40 hover:bg-primary-foreground/60"
                }`}
                aria-label={`Ir para banner ${index + 1}`}
              />
            ))}
          </div>
          <Button variant="ghost" size="icon" className={`${ARROW} left-6`} onClick={previous} aria-label="Banner anterior">
            <ChevronLeft className="h-7 w-7" />
          </Button>
          <Button variant="ghost" size="icon" className={`${ARROW} right-6`} onClick={next} aria-label="Próximo banner">
            <ChevronRight className="h-7 w-7" />
          </Button>
          <div className="absolute bottom-8 right-8 hidden font-mono text-sm text-primary-foreground/60 md:block">
            <span className="text-lg font-bold text-primary-foreground">{String(current + 1).padStart(2, "0")}</span>
            <span className="mx-2">/</span>
            <span>{String(slides.length).padStart(2, "0")}</span>
          </div>
        </>
      )}
    </section>
  );
};

export default Hero;
