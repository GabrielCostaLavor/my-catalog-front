import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import SlideMedia from "../../shared/SlideMedia";
import { defaultSlide, useSlides } from "../../shared/use-slides";
import type { StoreBanner } from "../../types";
import hero from "../assets/hero-banner.jpg";
import { BUY_BUTTON, CONTAINER } from "../styles";

const DEFAULT_SLIDES = [
  defaultSlide(hero, "MAIS ENERGIA NO SEU TREINO", "Encontre os suplementos certos para o seu objetivo"),
];

const ARROW =
  "absolute top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 transition-all hover:scale-110 hover:bg-background";

const HeroBanner = ({ banners }: { banners: StoreBanner[] }) => {
  const { slides, current, goTo, next, previous } = useSlides(banners, DEFAULT_SLIDES, 5000);
  const contentRef = useRef<HTMLDivElement>(null);
  const currentId = slides[current].id;

  useEffect(() => {
    if (!contentRef.current) return;
    const tween = gsap.fromTo(
      contentRef.current.children,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: "power3.out" },
    );
    return () => {
      tween.revert();
    };
  }, [currentId]);

  return (
    <section className="relative overflow-hidden" aria-label="Destaques">
      <div className="relative h-[300px] bg-foreground sm:h-[400px] md:h-[500px]">
        {slides.map((slide, index) => {
          const isCurrent = index === current;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-500 ${isCurrent ? "opacity-100" : "pointer-events-none opacity-0"}`}
              aria-hidden={!isCurrent}
            >
              <SlideMedia slide={slide} />
              {(slide.title || slide.description) && (
                <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/40 to-transparent" />
              )}
              {isCurrent && (
                <div className="absolute inset-0 flex items-center">
                  <div className={CONTAINER}>
                    <div ref={contentRef} className="max-w-xl space-y-4 px-10 md:px-12">
                      {slide.title && (
                        <h1 className="text-3xl font-bold text-background sm:text-4xl md:text-5xl">{slide.title}</h1>
                      )}
                      {slide.description && (
                        <p className="text-lg text-background/90 sm:text-xl">{slide.description}</p>
                      )}
                      <Button asChild size="lg" className={`px-8 ${BUY_BUTTON}`}>
                        <Link to={slide.link}>Comprar Agora</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <>
          <button type="button" onClick={previous} className={`${ARROW} left-2 md:left-4`} aria-label="Banner anterior">
            <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
          </button>
          <button type="button" onClick={next} className={`${ARROW} right-2 md:right-4`} aria-label="Próximo banner">
            <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map(({ id }, index) => (
              <button
                key={id}
                type="button"
                onClick={() => goTo(index)}
                className={`h-3 rounded-full transition-all duration-300 ${index === current ? "w-8 bg-background" : "w-3 bg-background/50"}`}
                aria-label={`Ir para banner ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default HeroBanner;
