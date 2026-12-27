import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useBrand } from "../../shared/use-brand";

const LINKS = [
  { to: storeRoutes.home, label: "Início" },
  { to: storeRoutes.products, label: "Roteiros" },
  { to: storeRoutes.about, label: "Sobre nós" },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `font-medium transition-colors hover:text-primary ${isActive ? "text-primary" : "text-foreground"}`;

const Header = () => {
  const { name, logoUrl } = useBrand();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card shadow-sm">
      <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-4">
        <Link to={storeRoutes.home} className="min-w-0">
          {logoUrl ? (
            <img src={logoUrl} alt={name} className="h-11 max-w-[180px] object-contain" />
          ) : (
            <span className="block truncate bg-gradient-brand bg-clip-text text-2xl font-bold text-transparent md:text-3xl">
              {name}
            </span>
          )}
        </Link>
        <nav className="hidden gap-6 md:flex">
          {LINKS.map(({ to, label }) => <NavLink key={to} to={to} end className={linkClass}>{label}</NavLink>)}
        </nav>
        <Button asChild className="hidden md:inline-flex">
          <Link to={storeRoutes.products}>Explorar</Link>
        </Button>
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
        <nav className="flex flex-col gap-4 border-t border-border px-4 py-4 md:hidden">
          {LINKS.map(({ to, label }) => (
            <NavLink key={to} to={to} end className={linkClass} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
