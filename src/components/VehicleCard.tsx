import { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Calendar, Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import gsap from "gsap";
import { resolveMediaUrl } from "@/lib/utils";

interface VehicleCardProps {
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
  index?: number;
}

const VehicleCard = ({
  id,
  slug,
  name,
  price,
  year,
  km,
  transmission,
  fuel,
  location,
  images,
  featured = false,
  index = 0,
}: VehicleCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const detailPath = `/vehicles/${slug || id}`;

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay: index * 0.1,
          ease: "power2.out",
        }
      );
    }
  }, [index]);

  const handleMouseEnter = () => {
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        y: -8,
        boxShadow: "var(--shadow-hover)",
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        y: 0,
        boxShadow: "var(--shadow-card)",
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  return (
    <div
      ref={cardRef}
      className="bg-card rounded-xl overflow-hidden shadow-card border border-border group"
      role="button"
      tabIndex={0}
      onClick={() => navigate(detailPath)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(detailPath);
        }
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative overflow-hidden">
        <img
          src={resolveMediaUrl(Array.isArray(images) ? images[0] : images)}
          alt={name}
          className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {featured && (
          <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground">
            Destaque
          </Badge>
        )}

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
          <p className="text-white text-xs flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {location}
          </p>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-lg text-foreground mb-2 line-clamp-2 min-h-[3.5rem]">
          {name}
        </h3>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{year}</span>
          </div>
          <div className="flex items-center gap-1">
            <Gauge className="w-4 h-4" />
            <span>{km}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary" className="text-xs">
            {transmission}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            {fuel}
          </Badge>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Preço</p>
            <p className="text-xl font-bold text-primary">{price}</p>
          </div>
          <Button
            className="bg-gradient-primary"
            onClick={(e) => {
              e.stopPropagation();
              navigate(detailPath);
            }}
          >
            Ver Detalhes
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
