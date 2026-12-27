import { useState } from "react";
import { ChevronRight, MessageCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import { formatPrice } from "../helpers";
import { describeCart } from "../shared/cart-summary";
import CustomerFields, { EMPTY_CUSTOMER } from "../shared/CustomerFields";
import ProductImage from "../shared/ProductImage";
import { useSendRequest } from "../shared/use-send-request";
import Layout from "./Layout";
import { BUY_BUTTON, CONTAINER } from "./styles";

const EMPTY_ADDRESS = { cep: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "" };
type Address = typeof EMPTY_ADDRESS;

const ADDRESS_FIELDS: { key: keyof Address; label: string; placeholder: string; maxLength?: number; wide?: boolean }[] = [
  { key: "cep", label: "CEP", placeholder: "00000-000", maxLength: 9 },
  { key: "street", label: "Rua", placeholder: "Nome da rua", wide: true },
  { key: "number", label: "Número", placeholder: "123" },
  { key: "complement", label: "Complemento", placeholder: "Apto, bloco, etc." },
  { key: "neighborhood", label: "Bairro", placeholder: "Bairro" },
  { key: "city", label: "Cidade", placeholder: "Cidade" },
  { key: "state", label: "Estado", placeholder: "UF", maxLength: 2 },
];

const formatCep = (value: string) => value.replace(/\D/g, "").replace(/^(\d{5})(\d)/, "$1-$2");

const describeAddress = (address: Address) =>
  [
    "*Endereço de entrega:*",
    `${address.street}, ${address.number}${address.complement ? ` - ${address.complement}` : ""}`,
    `${address.neighborhood}, ${address.city} - ${address.state}`,
    `CEP: ${address.cep}`,
  ].join("\n");

const Cart = () => {
  const { items, totalPrice, clear } = useCart();
  const navigate = useNavigate();
  const { send, sending } = useSendRequest();
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);
  const [address, setAddress] = useState(EMPTY_ADDRESS);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const sent = await send({
      customer,
      details: `${describeCart(items, totalPrice)}\n\n${describeAddress(address)}`,
      greeting: "*Novo pedido pela loja*",
      value: totalPrice,
    });
    if (!sent) return;
    clear();
    navigate(storeRoutes.home);
  };

  if (items.length === 0) {
    return (
      <Layout>
        <main className="flex flex-1 flex-col items-center justify-center gap-4 py-24">
          <h1 className="text-xl font-semibold">Seu carrinho está vazio</h1>
          <Button asChild>
            <Link to={storeRoutes.products}>Ver Produtos</Link>
          </Button>
        </main>
      </Layout>
    );
  }

  return (
    <Layout>
      <main className="flex-1 bg-secondary/30 py-8">
        <div className={CONTAINER}>
          <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground" aria-label="Você está em">
            <Link to={storeRoutes.home} className="hover:text-primary">Home</Link>
            <ChevronRight className="h-4 w-4" aria-hidden />
            <span className="text-foreground">Finalizar pedido</span>
          </nav>
          <h1 className="sr-only">Finalizar pedido</h1>

          <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <section className="rounded-xl bg-background p-6">
                <h2 className="mb-4 text-lg font-semibold">Informações de Contato</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <CustomerFields customer={customer} onChange={setCustomer} />
                </div>
              </section>

              <section className="rounded-xl bg-background p-6">
                <h2 className="mb-4 text-lg font-semibold">Endereço de Entrega</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {ADDRESS_FIELDS.map(({ key, label, wide, ...input }) => {
                    const required = key !== "complement";
                    return (
                      <div key={key} className={`space-y-2 ${wide ? "sm:col-span-2" : ""}`}>
                        <Label htmlFor={`address-${key}`}>{label}{required && " *"}</Label>
                        <Input
                          id={`address-${key}`}
                          {...input}
                          required={required}
                          value={address[key]}
                          onChange={({ target: { value } }) =>
                            setAddress((current) => ({ ...current, [key]: key === "cep" ? formatCep(value) : value }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <aside className="h-fit rounded-xl bg-background p-6 lg:sticky lg:top-48">
              <h2 className="mb-4 text-lg font-semibold">Resumo do Pedido</h2>
              <ul className="mb-4 space-y-3">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                      <ProductImage src={item.image} alt="" />
                    </div>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="line-clamp-2 font-medium">{item.name}</p>
                      <p>{item.quantity}x {formatPrice(item.price)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Entrega</span>
                  <span>A combinar</span>
                </div>
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span className="text-pix" data-testid="cart-total">{formatPrice(totalPrice)}</span>
                </div>
              </div>
              <Button type="submit" disabled={sending} className={`mt-6 h-auto min-h-12 w-full whitespace-normal ${BUY_BUTTON}`}>
                <MessageCircle className="mr-2 h-5 w-5 shrink-0" aria-hidden />
                {sending ? "Enviando..." : "Finalizar Pedido pelo WhatsApp"}
              </Button>
            </aside>
          </form>
        </div>
      </main>
    </Layout>
  );
};

export default Cart;
