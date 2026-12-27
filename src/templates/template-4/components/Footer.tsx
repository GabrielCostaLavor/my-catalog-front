import { Mail, MapPin, Phone, Plane } from "lucide-react";
import { Link } from "react-router-dom";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useBrand } from "../../shared/use-brand";
import { useCategories } from "../../shared/use-categories";

const LINK = "text-white/90 transition-colors hover:text-white";

const Footer = () => {
  const { name, phone, email, address } = useBrand();
  const categories = useCategories();
  const contacts = [
    { icon: Mail, value: email },
    { icon: Phone, value: phone },
    { icon: MapPin, value: address },
  ].filter(({ value }) => value);

  return (
    <footer className="mt-20 bg-gradient-to-br from-primary to-primary/80 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                <Plane className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-xl font-bold">{name}</span>
            </div>
            <p className="text-sm text-white/90">Escolha o destino e monte sua viagem com a nossa equipe.</p>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold">Links Rápidos</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to={storeRoutes.home} className={LINK}>Início</Link></li>
              <li><Link to={storeRoutes.products} className={LINK}>Viagens</Link></li>
              <li><Link to={storeRoutes.about} className={LINK}>Sobre Nós</Link></li>
            </ul>
          </div>

          {categories.length > 0 && (
            <div>
              <h3 className="mb-4 text-lg font-semibold">Categorias</h3>
              <ul className="space-y-2 text-sm">
                {categories.slice(0, 5).map(({ id, name: label }) => (
                  <li key={id}><Link to={storeRoutes.productsBy({ category: id })} className={LINK}>{label}</Link></li>
                ))}
              </ul>
            </div>
          )}

          {contacts.length > 0 && (
            <div>
              <h3 className="mb-4 text-lg font-semibold">Contato</h3>
              <ul className="space-y-3 text-sm text-white/90">
                {contacts.map(({ icon: Icon, value }) => (
                  <li key={value} className="flex items-start gap-2">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <span className="min-w-0 whitespace-pre-line break-words">{value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-8 border-t border-white/20 pt-8 text-center text-sm text-white/90">
          <p>&copy; {new Date().getFullYear()} {name}. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
