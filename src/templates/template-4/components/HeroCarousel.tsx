import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SlideMedia from "../../shared/SlideMedia";
import { defaultSlide, useSlides } from "../../shared/use-slides";
import type { StoreBanner } from "../../types";
import hero1 from "../assets/hero-banner-1.jpg";
import hero2 from "../assets/hero-banner-2.jpg";
import hero3 from "../assets/hero-banner-3.jpg";
import { CTA_BUTTON } from "../styles";

const DEFAULT_SLIDES = [
  defaultSlide(hero1, "Descubra Paraísos Tropicais", "As melhores praias estão esperando por você"),
  defaultSlide(hero2, "Aventura nas Montanhas", "Explore paisagens deslumbrantes e o ar puro da natureza"),
  defaultSlide(hero3, "Cidades Históricas", "Viaje no tempo e conheça culturas fascinantes"),
];

const ARROW =
  "absolute top-1/2 -translate-y-1/2 bg-white/20 text-white transition-opacity hover:bg-white/30 hover:text-white md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100";

const HeroCarousel = ({ banners }: { banners: StoreBanner[] }) => {
  const { slides, current, goTo, next, previous } = useSlides(banners, DEFAULT_SLIDES, 5000);

  return (
    <section className="group relative h-[500px] w-full overflow-hidden bg-foreground md:h-[600px]" aria-label="Destaques">
      {slides.map((slide, index) => {
        const isCurrent = index === current;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${isCurrent ? "opacity-100" : "pointer-events-none opacity-0"}`}
            aria-hidden={!isCurrent}
          >
            <SlideMedia slide={slide} />
            {(slide.title || slide.description) && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
            )}
            {isCurrent && (
              <div className={`absolute inset-0 flex justify-center px-14 text-center ${slide.title || slide.description ? "items-center" : "items-end pb-16"}`}>
                <div className="max-w-4xl animate-store-fade-in">
                  {slide.title && (
                    <h1 className="mb-4 text-4xl font-bold text-white drop-shadow-lg md:text-6xl">{slide.title}</h1>
                  )}
                  {slide.description && (
                    <p className="mb-8 text-lg text-white/90 drop-shadow-md md:text-2xl">{slide.description}</p>
                  )}
                  <Button asChild size="lg" className={CTA_BUTTON}>
                    <Link to={slide.link}>Explorar Destinos</Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {slides.length > 1 && (
        <>
          <Button variant="ghost" size="icon" className={`${ARROW} left-4`} onClick={previous} aria-label="Banner anterior">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button variant="ghost" size="icon" className={`${ARROW} right-4`} onClick={next} aria-label="Próximo banner">
            <ChevronRight className="h-6 w-6" />
          </Button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map(({ id }, index) => (
              <button
                key={id}
                type="button"
                onClick={() => goTo(index)}
                className={`h-3 rounded-full transition-all ${index === current ? "w-8 bg-white" : "w-3 bg-white/50 hover:bg-white/75"}`}
                aria-label={`Ir para banner ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default HeroCarousel;
