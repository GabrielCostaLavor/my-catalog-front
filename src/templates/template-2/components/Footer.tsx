import { Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useBrand } from "../../shared/use-brand";
import Brand from "./Brand";

const Footer = () => {
  const { name, phone, email, address } = useBrand();
  const contacts = [
    { icon: Mail, value: email },
    { icon: Phone, value: phone },
    { icon: MapPin, value: address },
  ].filter(({ value }) => value);

  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Brand />
            <p className="mt-4 text-sm text-muted-foreground">
              Escolha seus produtos e finalize o pedido direto com a nossa equipe.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-semibold">Links Úteis</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to={storeRoutes.products} className="transition-colors hover:text-foreground">Produtos</Link></li>
              <li><Link to={storeRoutes.cart} className="transition-colors hover:text-foreground">Carrinho</Link></li>
              <li><Link to={storeRoutes.about} className="transition-colors hover:text-foreground">Sobre Nós</Link></li>
            </ul>
          </div>

          {contacts.length > 0 && (
            <div>
              <h3 className="mb-4 font-semibold">Contato</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {contacts.map(({ icon: Icon, value }) => (
                  <li key={value} className="flex items-start gap-2">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <span className="whitespace-pre-line">{value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {name}. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
