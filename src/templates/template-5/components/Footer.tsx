import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useBrand } from "../../shared/use-brand";
import { useCategories } from "../../shared/use-categories";

const LINK = "transition-colors hover:text-white hover:underline";

const Footer = () => {
  const { name, phone, email, address, whatsappUrl } = useBrand();
  const categories = useCategories();
  const whatsapp = whatsappUrl("Olá! Gostaria de saber mais sobre os roteiros.");
  const contacts = [
    { icon: Phone, value: phone },
    { icon: Mail, value: email },
    { icon: MapPin, value: address },
  ].filter(({ value }) => value);

  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="mb-4 text-2xl font-bold">{name}</h3>
            <p className="text-primary-foreground/90">Experiências inesquecíveis, do planejamento à chegada.</p>
          </div>
          <div>
            <h4 className="mb-4 text-lg font-semibold">Links Rápidos</h4>
            <ul className="space-y-2 text-primary-foreground/90">
              <li><Link to={storeRoutes.home} className={LINK}>Início</Link></li>
              <li><Link to={storeRoutes.products} className={LINK}>Roteiros</Link></li>
              <li><Link to={storeRoutes.about} className={LINK}>Sobre Nós</Link></li>
            </ul>
          </div>
          {categories.length > 0 && (
            <div>
              <h4 className="mb-4 text-lg font-semibold">Categorias</h4>
              <ul className="space-y-2 text-primary-foreground/90">
                {categories.slice(0, 5).map(({ id, name: label }) => (
                  <li key={id}><Link to={storeRoutes.productsBy({ category: id })} className={LINK}>{label}</Link></li>
                ))}
              </ul>
            </div>
          )}
          {contacts.length > 0 && (
            <div>
              <h4 className="mb-4 text-lg font-semibold">Contato</h4>
              <ul className="space-y-3 text-primary-foreground/90">
                {contacts.map(({ icon: Icon, value }) => (
                  <li key={value} className="flex items-start gap-2">
                    <Icon className="mt-1 h-4 w-4 shrink-0" aria-hidden />
                    <span className="min-w-0 whitespace-pre-line break-words">{value}</span>
                  </li>
                ))}
              </ul>
              {whatsapp && (
                <Button asChild className="mt-4 w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="mr-2 h-4 w-4" aria-hidden />
                    Fale no WhatsApp
                  </a>
                </Button>
              )}
            </div>
          )}
        </div>
        <div className="mt-8 border-t border-primary-foreground/20 pt-8 text-center text-primary-foreground/80">
          <p>&copy; {new Date().getFullYear()} {name}. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
