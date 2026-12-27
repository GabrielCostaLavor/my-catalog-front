import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SlideMedia from "../../shared/SlideMedia";
import { defaultSlide, useSlides } from "../../shared/use-slides";
import type { StoreBanner } from "../../types";
import heroBeach from "../assets/hero-beach.jpg";
import heroCity from "../assets/hero-city.jpg";
import heroMountain from "../assets/hero-mountain.jpg";

const DEFAULT_SLIDES = [
  defaultSlide(heroBeach, "Descubra o Paraíso", "Explore as praias mais bonitas do mundo"),
  defaultSlide(heroMountain, "Aventuras na Montanha", "Conquiste picos e vales de tirar o fôlego"),
  defaultSlide(heroCity, "Experiências Culturais", "Viva a energia de grandes cidades"),
];

const ARROW =
  "absolute top-1/2 hidden -translate-y-1/2 border-primary-foreground/30 bg-background/20 text-primary-foreground backdrop-blur-sm hover:bg-background/40 hover:text-primary-foreground sm:flex";

const HeroCarousel = ({ banners }: { banners: StoreBanner[] }) => {
  const { slides, current, goTo, next, previous } = useSlides(banners, DEFAULT_SLIDES, 5000);

  return (
    <section className="relative h-[500px] overflow-hidden rounded-2xl bg-foreground md:h-[600px]" aria-label="Destaques">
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
              <div className="absolute inset-0 bg-gradient-overlay" />
            )}
            {isCurrent && (
              <div className={`absolute inset-0 flex justify-center px-6 text-center text-primary-foreground sm:px-16 ${slide.title || slide.description ? "items-center" : "items-end pb-16"}`}>
                <div className="max-w-4xl animate-store-fade-in">
                  {slide.title && (
                    <h1 className="mb-4 text-4xl font-bold md:text-7xl">{slide.title}</h1>
                  )}
                  {slide.description && (
                    <p className="mb-8 text-xl md:text-2xl">{slide.description}</p>
                  )}
                  <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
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
          <Button variant="outline" size="icon" className={`${ARROW} left-4`} onClick={previous} aria-label="Banner anterior">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button variant="outline" size="icon" className={`${ARROW} right-4`} onClick={next} aria-label="Próximo banner">
            <ChevronRight className="h-6 w-6" />
          </Button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map(({ id }, index) => (
              <button
                key={id}
                type="button"
                onClick={() => goTo(index)}
                className={`h-2 rounded-full transition-all ${index === current ? "w-8 bg-primary-foreground" : "w-2 bg-primary-foreground/50"}`}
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
