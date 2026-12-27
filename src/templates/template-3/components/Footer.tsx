import { Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useBrand } from "../../shared/use-brand";
import { useCategories } from "../../shared/use-categories";
import { CONTAINER } from "../styles";

const LINK = "transition-colors hover:text-primary";

const Footer = () => {
  const { name, phone, email, address } = useBrand();
  const categories = useCategories();
  const contacts = [
    { icon: Phone, value: phone },
    { icon: Mail, value: email },
    { icon: MapPin, value: address },
  ].filter(({ value }) => value);

  return (
    <footer className="bg-foreground text-background">
      <div className={`${CONTAINER} py-12`}>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="mb-4 text-xl font-bold">{name}</h3>
            <p className="text-sm text-muted">Escolha seus produtos e finalize o pedido direto com a nossa equipe.</p>
          </div>

          {categories.length > 0 && (
            <div>
              <h4 className="mb-4 font-semibold">Categorias</h4>
              <ul className="space-y-2 text-sm text-muted">
                {categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link to={storeRoutes.productsBy({ category: category.id })} className={LINK}>{category.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="mb-4 font-semibold">Institucional</h4>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link to={storeRoutes.about} className={LINK}>Sobre Nós</Link></li>
              <li><Link to={storeRoutes.products} className={LINK}>Todos os Produtos</Link></li>
            </ul>
          </div>

          {contacts.length > 0 && (
            <div>
              <h4 className="mb-4 font-semibold">Contato</h4>
              <ul className="space-y-3 text-sm text-muted">
                {contacts.map(({ icon: Icon, value }) => (
                  <li key={value} className="flex items-start gap-2">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                    <span className="min-w-0 whitespace-pre-line break-words">{value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-8 border-t border-muted/20 pt-8 text-center text-sm text-muted">
          <p>© {new Date().getFullYear()} {name}. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
