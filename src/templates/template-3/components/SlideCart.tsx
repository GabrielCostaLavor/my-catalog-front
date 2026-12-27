import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/shared/contexts/cart-context";
import { storeRoutes } from "@/shared/lib/store-routes";
import { formatPrice } from "../../helpers";
import ProductImage from "../../shared/ProductImage";
import { BUY_BUTTON } from "../styles";

const SlideCart = () => {
  const { items, totalItems, totalPrice, isOpen, setOpen, setQuantity, remove } = useCart();
  const close = () => setOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md" aria-describedby={undefined}>
        <SheetTitle className="flex items-center gap-2 border-b border-border p-4 text-lg font-semibold">
          <ShoppingBag className="h-5 w-5 text-primary" aria-hidden />
          Seu Carrinho ({totalItems})
        </SheetTitle>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-4 text-center">
            <ShoppingBag className="mb-4 h-16 w-16 text-muted-foreground" aria-hidden />
            <p className="mb-4 text-muted-foreground">Seu carrinho está vazio</p>
            <Button onClick={close} variant="outline">Continuar Comprando</Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-4 overflow-y-auto p-4">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 rounded-lg bg-secondary/50 p-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                    <ProductImage src={item.image} alt="" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setQuantity(item.id, item.quantity - 1)}
                          className="rounded p-1 transition-colors hover:bg-background"
                          aria-label={`Diminuir ${item.name}`}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item.id, item.quantity + 1)}
                          className="rounded p-1 transition-colors hover:bg-background"
                          aria-label={`Aumentar ${item.name}`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="font-semibold text-pix">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="self-start rounded p-1 text-destructive transition-colors hover:bg-destructive/10"
                    aria-label={`Remover ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="space-y-4 border-t border-border p-4">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Entrega</span>
                <span>A combinar</span>
              </div>
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span className="text-pix">{formatPrice(totalPrice)}</span>
              </div>
              <div className="space-y-2">
                <Button asChild className={`w-full py-6 ${BUY_BUTTON}`}>
                  <Link to={storeRoutes.cart} onClick={close}>Finalizar Compra</Link>
                </Button>
                <Button variant="outline" className="w-full" onClick={close}>Continuar Comprando</Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default SlideCart;
