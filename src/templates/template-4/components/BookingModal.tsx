import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatPrice } from "../../helpers";
import CustomerFields, { EMPTY_CUSTOMER } from "../../shared/CustomerFields";
import { useSendRequest } from "../../shared/use-send-request";
import type { StoreProduct } from "../../types";
import { CTA_BUTTON } from "../styles";

interface BookingModalProps {
  product: StoreProduct;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BookingModal = ({ product, open, onOpenChange }: BookingModalProps) => {
  const { send, sending } = useSendRequest();
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const sent = await send({
      customer,
      details: `Viagem: ${product.name} (${formatPrice(product.finalPrice)})`,
      greeting: "*Novo pedido de reserva*",
      value: product.finalPrice,
    });
    if (!sent) return;
    setCustomer(EMPTY_CUSTOMER);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reserve sua viagem</DialogTitle>
          <DialogDescription>
            Preencha seus dados para pedir a reserva de <strong>{product.name}</strong>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <CustomerFields customer={customer} onChange={setCustomer} />
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">Cancelar</Button>
            <Button type="submit" disabled={sending} className={`flex-1 ${CTA_BUTTON}`}>
              {sending ? "Enviando..." : "Pedir Reserva"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BookingModal;
