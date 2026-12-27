import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Menu, X, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import gsap from "gsap";
import { usePlatformInfo } from "@/hooks/usePlatformInfo";
import { buildWhatsappUrl } from "@/lib/utils";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const { info } = usePlatformInfo();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (headerRef.current) {
      gsap.fromTo(
        headerRef.current,
        { y: -100, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
      );
    }
  }, []);

  const isActive = (path: string) => location.pathname === path;
  const logoUrl = info?.logoUrl;

  const handleWhatsapp = () => {
    const url = buildWhatsappUrl(
      info?.contactPhone || "",
      "Olá! Gostaria de saber mais sobre os veículos."
    );
    if (url) {
      window.open(url, "_blank");
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`${storeRoutes.products}?search=${encodeURIComponent(searchTerm.trim())}`);
      setIsMenuOpen(false);
    }
  };

  const clearSearch = () => {
    setSearchTerm("");
    navigate(storeRoutes.products);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-card/95 backdrop-blur-md shadow-md" : "bg-card"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to={storeRoutes.home} className="flex items-center space-x-2 group">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="Logo"
                className="h-12 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform">
                <span className="text-black font-bold text-xl">A</span>
              </div>
            )}
            <div className="block">
              <h1 className="text-xl font-bold text-foreground">AutoPrime</h1>
              <p className="text-xs text-muted-foreground">Veículos Selecionados</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link
              to={storeRoutes.home}
              className={`text-sm font-medium transition-colors ${
                isActive(storeRoutes.home)
                  ? "text-primary"
                  : "text-foreground hover:text-primary"
              }`}
            >
              Home
            </Link>
            <Link
              to={storeRoutes.products}
              className={`text-sm font-medium transition-colors ${
                isActive(storeRoutes.products)
                  ? "text-primary"
                  : "text-foreground hover:text-primary"
              }`}
            >
              Veículos
            </Link>
            <Link
              to={storeRoutes.about}
              className={`text-sm font-medium transition-colors ${
                isActive(storeRoutes.about)
                  ? "text-primary"
                  : "text-foreground hover:text-primary"
              }`}
            >
              Sobre nós
            </Link>
          </nav>

          {/* Search Bar - Desktop */}
          <div className="hidden lg:flex items-center flex-1 max-w-md mx-8">
            <form onSubmit={handleSearch} className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="text"
                placeholder="Buscar veículo..."
                className="pl-10 pr-10 bg-secondary border-border"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />{searchTerm && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8"
                    onClick={clearSearch}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
            </form>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleWhatsapp}
              disabled={!info?.contactPhone}
            >
              <Phone className="w-5 h-5" />
            </Button>
            {/* <Button size="sm" className="bg-gradient-accent text-black hover:text-white transition-colors px-3 py-1 text-xs">
              Vender Veículo
            </Button> */}
          </div>
        </div>


      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-card border-t border-border border-b border-gray-200 rounded-b-lg shadow-sm">
          <nav className="container mx-auto px-4 py-4 flex flex-col space-y-4">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="text"
                placeholder="Buscar veículo..."
                className="pl-10 pr-10 bg-secondary"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8"
                  onClick={clearSearch}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </form>
            <Link
              to={storeRoutes.home}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to={storeRoutes.products}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Veículos
            </Link>
            <Link
              to={storeRoutes.about}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Sobre nós
            </Link>
            <div className="grid grid-cols-3 items-center">
              <div className="flex justify-start">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleWhatsapp}
                  disabled={!info?.contactPhone}
                >
                  <Phone className="w-5 h-5" />
                </Button>
              </div>
              {/* <div className="flex justify-center">
                <Button className="bg-gradient-accent text-black hover:text-white transition-colors px-6">
                  Vender Veículo
                </Button>
              </div> */}
              <div></div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
