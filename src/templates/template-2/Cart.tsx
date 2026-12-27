import { useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import { formatPrice } from "../helpers";
import { describeCart } from "../shared/cart-summary";
import CustomerFields, { EMPTY_CUSTOMER } from "../shared/CustomerFields";
import ProductImage from "../shared/ProductImage";
import { useSendRequest } from "../shared/use-send-request";
import Layout from "./Layout";

const Cart = () => {
  const { items, totalPrice, setQuantity, remove, clear } = useCart();
  const navigate = useNavigate();
  const { send, sending } = useSendRequest();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);

  const handleCheckout = async (event: React.FormEvent) => {
    event.preventDefault();
    const sent = await send({
      customer,
      details: describeCart(items, totalPrice),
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
        <main className="flex flex-1 items-center justify-center py-24 text-center">
          <div>
            <ShoppingBag className="mx-auto mb-4 h-24 w-24 text-muted-foreground" aria-hidden />
            <h1 className="mb-4 text-2xl font-bold">Seu carrinho está vazio</h1>
            <p className="mb-6 text-muted-foreground">Adicione produtos ao carrinho para continuar</p>
            <Button asChild>
              <Link to={storeRoutes.products}>Ver Produtos</Link>
            </Button>
          </div>
        </main>
      </Layout>
    );
  }

  return (
    <Layout>
      <main className="flex-1 py-8">
        <div className="container">
          <h1 className="mb-8 text-4xl font-bold">Carrinho de Compras</h1>

          <div className="grid gap-8 lg:grid-cols-3">
            <ul className="space-y-4 lg:col-span-2">
              {items.map((item) => (
                <li key={item.id}>
                  <Card className="flex gap-4 p-4">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg">
                      <ProductImage src={item.image} alt="" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link to={storeRoutes.product(item.slug)} className="font-semibold hover:text-primary">
                        {item.name}
                      </Link>
                      <p className="my-1 text-sm text-muted-foreground">{item.subtitle}</p>
                      <p className="text-lg font-bold text-primary">{formatPrice(item.price)}</p>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <Button variant="ghost" size="icon" onClick={() => remove(item.id)} aria-label={`Remover ${item.name}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <div className="flex items-center">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(item.id, item.quantity - 1)}
                          aria-label={`Diminuir ${item.name}`}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-10 text-center font-medium">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(item.id, item.quantity + 1)}
                          aria-label={`Aumentar ${item.name}`}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>

            <Card className="sticky top-20 h-fit p-6">
              <h2 className="mb-6 text-2xl font-bold">Resumo do Pedido</h2>
              <div className="mb-6 space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">{item.name} × {item.quantity}</span>
                    <span className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="mb-6 flex justify-between border-t pt-4 text-lg font-bold">
                <span>Total</span>
                <span className="text-primary" data-testid="cart-total">{formatPrice(totalPrice)}</span>
              </div>
              <Button size="lg" className="h-auto min-h-11 w-full whitespace-normal" onClick={() => setCheckoutOpen(true)}>
                Finalizar Pedido pelo WhatsApp
              </Button>
              <Button variant="outline" className="mt-3 w-full" asChild>
                <Link to={storeRoutes.products}>Continuar Comprando</Link>
              </Button>
            </Card>
          </div>
        </div>
      </main>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Finalizar Pedido</DialogTitle>
            <DialogDescription>Preencha seus dados para enviar o pedido à loja</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCheckout} className="space-y-4">
            <CustomerFields customer={customer} onChange={setCustomer} />
            <Button type="submit" className="w-full" disabled={sending}>
              {sending ? "Enviando..." : "Enviar Pedido"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Cart;
