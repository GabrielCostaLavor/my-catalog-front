import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Phone, Mail, MapPin } from "lucide-react";
import { usePlatformInfo } from "@/hooks/usePlatformInfo";
import { buildWhatsappUrl } from "@/lib/utils";
import { storeRoutes } from "@/shared/lib/store-routes";

const Footer = () => {
  const { info } = usePlatformInfo();
  const logoUrl = info?.logoUrl;
  const contact = {
    address: info?.address || "Av. Santos Dumont, 1234\nFortaleza - CE",
    phone: info?.contactPhone || "(85) 3456-7890",
    email: info?.contactEmail || "contato@autoprime.com",
  };

  const handleWhatsapp = () => {
    const url = buildWhatsappUrl(
      info?.contactPhone || "",
      "Olá! Gostaria de saber mais sobre os veículos."
    );
    if (url) {
      window.open(url, "_blank");
    }
  };

  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-x-8">
          {/* Logo e Descrição */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="h-12 w-auto max-w-[140px]" />
              ) : (
                <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <span className="text-black font-bold text-xl">A</span>
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-foreground">AutoPrime</h3>
                <p className="text-xs text-muted-foreground">Veículos Selecionados</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-4">
              Sua concessionária de confiança há mais de 15 anos. Veículos seminovos com qualidade garantida.
            </p>
            <div className="flex space-x-3">
              <a
                href="#"
                className="w-9 h-9 bg-secondary rounded-full flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-9 h-9 bg-secondary rounded-full flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-9 h-9 bg-secondary rounded-full flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>
          {/* Links Rápidos */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Links Rápidos</h4>
            <ul className="space-y-3">
              <li>
                <Link to={storeRoutes.home} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to={storeRoutes.products} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Veículos
                </Link>
              </li>
              <li>
                <Link to={storeRoutes.about} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Sobre Nós
                </Link>
              </li>
              <li>
                <a href="#contact" 
                   className="text-sm text-muted-foreground hover:text-primary transition-colors" 
                   onClick={info?.contactPhone ? handleWhatsapp : undefined}
                >
                  Contato
                </a>
              </li>
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Contato</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="whitespace-pre-line">{contact.address}</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>{contact.phone}</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span>{contact.email}</span>
              </li>
            </ul>
          </div>

          {/* Localização */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Localização</h4>
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3981.3595134614766!2d-38.515236625214015!3d-3.7315767962423347!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7c74859660a0c57%3A0x6c23f0b00259f1d7!2sAv.%20Santos%20Dumont%2C%201234%20-%20Aldeota%2C%20Fortaleza%20-%20CE%2C%2060191-156!5e0!3m2!1spt-BR!2sbr!4v1765284272670!5m2!1spt-BR!2sbr" 
              width="100%" 
              height="135" 
              style={{ border:0, borderRadius: '8px' }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade">
            </iframe>
          </div>
        </div>

        {/* Direitos Reservados */}
        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} AutoPrime Veículos. Todos os direitos reservados.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Desenvolvido por{" "}
            <a
              className="text-primary hover:underline"
              href="https://www.grupofocusagency.com"
              target="_blank"
              rel="noreferrer"
            >
              Grupo Fōcus Agency
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
