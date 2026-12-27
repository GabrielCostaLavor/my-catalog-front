import { useState } from "react";
import { Menu, Plane, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useBrand } from "../../shared/use-brand";
import { CTA_BUTTON } from "../styles";

const LINKS = [
  { to: storeRoutes.home, label: "Início" },
  { to: storeRoutes.products, label: "Viagens" },
  { to: storeRoutes.about, label: "Sobre" },
];

const Navbar = () => {
  const { name, logoUrl } = useBrand();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 w-full bg-white/95 shadow-sm backdrop-blur-sm" aria-label="Principal">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to={storeRoutes.home} className="flex min-w-0 items-center gap-2 text-xl font-bold text-primary">
            {logoUrl ? (
              <img src={logoUrl} alt={name} className="h-11 max-w-[180px] object-contain" />
            ) : (
              <>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-brand">
                  <Plane className="h-5 w-5 text-white" aria-hidden />
                </span>
                <span className="truncate">{name}</span>
              </>
            )}
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            {LINKS.map(({ to, label }) => (
              <Link key={to} to={to} className="font-medium text-foreground transition-colors hover:text-primary">{label}</Link>
            ))}
            <Button asChild className={CTA_BUTTON}>
              <Link to={storeRoutes.products}>Reserve Agora</Link>
            </Button>
          </div>

          <button
            type="button"
            className="p-2 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <div className="flex animate-store-fade-in flex-col gap-2 py-4 md:hidden">
            {LINKS.map(({ to, label }) => (
              <Link key={to} to={to} className="px-2 py-2 font-medium hover:text-primary" onClick={() => setOpen(false)}>{label}</Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
