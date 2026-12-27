import type { ComponentType } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { storeRoutes } from "@/shared/lib/store-routes";
import type { LayoutProps } from "../types";
import { useBrand } from "./use-brand";

/** "Sobre nós" com os dados cadastrados da empresa, no layout do template. */
export function createAbout(Layout: ComponentType<LayoutProps>) {
  return function About() {
    const { name, logoUrl, phone, email, address, whatsappUrl } = useBrand();
    const whatsapp = whatsappUrl("Olá! Gostaria de saber mais sobre a loja.");
    const contacts = [
      { icon: Phone, label: "Telefone", value: phone },
      { icon: Mail, label: "E-mail", value: email },
      { icon: MapPin, label: "Endereço", value: address },
    ].filter(({ value }) => value);

    return (
      <Layout>
        <main className="container mx-auto max-w-4xl flex-1 px-4 py-16">
          <div className="text-center">
            {logoUrl && <img src={logoUrl} alt={name} className="mx-auto mb-8 h-24 max-w-[240px] object-contain" />}
            <h1 className="text-4xl font-bold md:text-5xl">Sobre nós</h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Conheça os produtos da {name} e fale com a nossa equipe para tirar dúvidas ou fazer o seu pedido.
            </p>
          </div>

          {contacts.length > 0 && (
            <div className="mt-12 flex flex-wrap justify-center gap-6">
              {contacts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="w-full rounded-lg border bg-card p-6 text-center sm:w-64">
                  <Icon className="mx-auto mb-3 h-6 w-6 text-primary" aria-hidden />
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-1 whitespace-pre-line break-words font-medium">{value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild>
              <Link to={storeRoutes.products}>Ver produtos</Link>
            </Button>
            {whatsapp && (
              <Button size="lg" variant="outline" asChild>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-5 w-5" aria-hidden />
                  Falar no WhatsApp
                </a>
              </Button>
            )}
          </div>
        </main>
      </Layout>
    );
  };
}
