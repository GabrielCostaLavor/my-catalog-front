import { useState } from "react";
import { toast } from "sonner";
import { dashboardApi } from "@/lib/api";
import { useFacebookPixel } from "@/lib/fb";
import { useBrand } from "./use-brand";

interface StoreRequest {
  customer: { name: string; email: string; phone: string };
  /** O que o cliente quer, em texto. Aparece no painel e na mensagem. */
  details: string;
  /** Primeira linha da mensagem do WhatsApp. */
  greeting: string;
  /** Valor total, para o evento do Facebook Pixel. */
  value: number;
}

/**
 * Pedido ou reserva: salva em "Solicitações de orçamento" no painel da empresa
 * e abre o WhatsApp com a mensagem pronta.
 */
export function useSendRequest() {
  const { whatsappUrl } = useBrand();
  const { trackEcommerceEvent } = useFacebookPixel();
  const [sending, setSending] = useState(false);

  /** true se a empresa recebeu o pedido por pelo menos um dos dois caminhos. */
  const send = async ({ customer, details, greeting, value }: StoreRequest): Promise<boolean> => {
    setSending(true);
    let saved = true;
    try {
      await dashboardApi.createClient({ ...customer, description: details });
      trackEcommerceEvent("Lead", { value, currency: "BRL" });
    } catch (error) {
      console.error("Erro ao salvar a solicitação", error);
      saved = false;
    } finally {
      setSending(false);
    }

    const url = whatsappUrl(
      `${greeting}\n\n${details}\n\n*Meus dados:*\nNome: ${customer.name}\nTelefone: ${customer.phone}\nE-mail: ${customer.email}`,
    );
    if (!saved && !url) {
      toast.error("Não foi possível enviar agora. Tente de novo em instantes.");
      return false;
    }
    // Se o navegador bloquear a nova aba, abre na mesma.
    if (url && !window.open(url, "_blank")) window.location.assign(url);
    toast.success(saved ? "Pedido enviado! A loja vai entrar em contato." : "Abrindo o WhatsApp da loja...");
    return true;
  };

  return { send, sending };
}
