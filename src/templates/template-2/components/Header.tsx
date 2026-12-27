import { useState } from "react";
import { Menu, Search, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import Brand from "./Brand";

const LINKS = [
  { to: storeRoutes.home, label: "Início" },
  { to: storeRoutes.products, label: "Produtos" },
  { to: storeRoutes.about, label: "Sobre" },
];

const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) =>
  LINKS.map(({ to, label }) => (
    <Link key={to} to={to} onClick={onNavigate} className="text-foreground transition-colors hover:text-primary">
      {label}
    </Link>
  ));

const Header = () => {
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to={storeRoutes.home}>
          <Brand />
        </Link>

        <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
          <NavLinks />
        </nav>

        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" asChild className="hidden md:flex">
            <Link to={storeRoutes.products} aria-label="Buscar produtos">
              <Search className="h-5 w-5" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild className="relative">
            <Link to={storeRoutes.cart} aria-label={`Carrinho, ${totalItems} item(ns)`}>
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center px-1 text-xs">
                  {totalItems}
                </Badge>
              )}
            </Link>
          </Button>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" aria-label="Abrir menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-8 flex flex-col space-y-4">
                <NavLinks onNavigate={() => setMenuOpen(false)} />
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
