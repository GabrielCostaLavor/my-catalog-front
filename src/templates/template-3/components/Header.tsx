import { useState } from "react";
import { ChevronDown, Menu, Search, ShoppingCart, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useBrand } from "../../shared/use-brand";
import { useCategories } from "../../shared/use-categories";
import { CONTAINER } from "../styles";

const SearchForm = ({ onSearch }: { onSearch: (search: string) => void }) => {
  const [search, setSearch] = useState("");
  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(search.trim());
      }}
    >
      <Input
        placeholder="O que você está buscando?"
        aria-label="Buscar produtos"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="w-full rounded-lg border-2 border-primary pl-4 pr-12"
      />
      <Button type="submit" size="icon" className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2" aria-label="Buscar">
        <Search className="h-4 w-4" />
      </Button>
    </form>
  );
};

const Header = () => {
  const { name, logoUrl } = useBrand();
  const { totalItems, setOpen } = useCart();
  const categories = useCategories();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const search = (text: string) => {
    setMenuOpen(false);
    navigate(text ? storeRoutes.productsBy({ search: text }) : storeRoutes.products);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="bg-primary py-2 text-center text-sm text-primary-foreground">
        Monte seu pedido e finalize pelo <strong>WhatsApp</strong>
      </div>

      <div className={`${CONTAINER} py-4`}>
        <div className="flex items-center justify-between gap-4">
          <Link to={storeRoutes.home} className="min-w-0 shrink-0">
            {logoUrl ? (
              <img src={logoUrl} alt={name} className="h-12 max-w-[180px] object-contain" />
            ) : (
              <span className="text-2xl font-bold text-primary">{name}</span>
            )}
          </Link>

          <div className="hidden max-w-xl flex-1 md:flex">
            <SearchForm onSearch={search} />
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="relative flex items-center gap-2 text-sm transition-colors hover:text-primary"
              aria-label={`Abrir carrinho, ${totalItems} item(ns)`}
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-3 left-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-buy px-1 text-xs font-bold text-white">
                  {totalItems}
                </span>
              )}
              <span className="hidden lg:inline">Carrinho</span>
            </button>
            <button
              type="button"
              className="p-2 md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        <div className="mt-4 md:hidden">
          <SearchForm onSearch={search} />
        </div>
      </div>

      <nav className="hidden border-t border-border bg-secondary/50 md:block" aria-label="Categorias">
        <ul className={`${CONTAINER} flex items-center gap-1`}>
          <li className="group relative shrink-0">
            <Link
              to={storeRoutes.products}
              className="flex items-center gap-1 px-4 py-3 font-medium transition-colors hover:text-primary"
            >
              <Menu className="h-4 w-4" aria-hidden />
              Categorias
              <ChevronDown className="h-4 w-4" aria-hidden />
            </Link>
            <div className="invisible absolute left-0 top-full z-50 min-w-[220px] rounded-lg border border-border bg-background opacity-0 shadow-lg transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <Link to={storeRoutes.products} className="block rounded-t-lg px-4 py-2 transition-colors hover:bg-secondary">
                Todos os produtos
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={storeRoutes.productsBy({ category: category.id })}
                  className="block px-4 py-2 transition-colors last:rounded-b-lg hover:bg-secondary"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </li>
          {categories.slice(0, 5).map((category) => (
            <li key={category.id} className="min-w-0">
              <Link
                to={storeRoutes.productsBy({ category: category.id })}
                className="block truncate px-4 py-3 font-medium transition-colors hover:text-primary"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {menuOpen && (
        <nav
          className="absolute left-0 right-0 top-full max-h-[60vh] overflow-y-auto border-b border-border bg-background shadow-lg md:hidden"
          aria-label="Menu"
        >
          <ul className={`${CONTAINER} space-y-1 py-4`}>
            {[
              { id: "all", name: "Todos os produtos", to: storeRoutes.products },
              ...categories.map(({ id, name }) => ({ id, name, to: storeRoutes.productsBy({ category: id }) })),
              { id: "about", name: "Sobre nós", to: storeRoutes.about },
            ].map(({ id, name, to }) => (
              <li key={id}>
                <Link to={to} className="block rounded-lg px-4 py-2 hover:bg-secondary" onClick={() => setMenuOpen(false)}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
};

export default Header;
