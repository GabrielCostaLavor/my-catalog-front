import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone } from "lucide-react";
import { toast } from "sonner";
import { usePlatformInfo } from "@/hooks/usePlatformInfo";
import { buildWhatsappUrl } from "@/lib/utils";
import { dashboardApi } from "@/lib/api";
import { useFacebookPixel } from "@/lib/fb";

interface ProposalFormProps {
  vehicleName: string;
  vehiclePrice: string;
}

const ProposalForm = ({ vehicleName, vehiclePrice }: ProposalFormProps) => {
  const { info } = usePlatformInfo();
  const { trackEcommerceEvent } = useFacebookPixel();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phone) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    const message = `Olá! Tenho interesse no veículo *${vehicleName}* (${vehiclePrice}).

*Meus dados:*
Nome: ${formData.name}
Email: ${formData.email}
Telefone: ${formData.phone}

${formData.message ? `Mensagem: ${formData.message}` : ""}`;

    try {
      setSubmitting(true);
      await dashboardApi.createClient({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        description: `Veículo: ${vehicleName} (${vehiclePrice})\n${formData.message || "Sem mensagem adicional"}`,
      });
      
      // Disparar evento Lead para Meta Business
      trackEcommerceEvent('Lead', {
        content_name: vehicleName,
        value: parseFloat(vehiclePrice.replace(/[^0-9,]/g, '').replace(',', '.')),
        currency: 'BRL'
      });
      
    } catch (error) {
      // still allow whatsapp redirect but inform failure to save
      toast.error("Não foi possível salvar sua solicitação, mas vamos abrir o WhatsApp.");
    } finally {
      setSubmitting(false);
    }

    const whatsappUrl = buildWhatsappUrl(info?.contactPhone || "", message);

    if (!whatsappUrl) {
      toast.error("Número de WhatsApp não configurado.");
      return;
    }

    window.open(whatsappUrl, "_blank");
    toast.success("Redirecionando para WhatsApp...");

    setFormData({
      name: "",
      email: "",
      phone: "",
      message: "",
    });
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Envie sua Proposta</CardTitle>
        <CardDescription>
          Preencha o formulário e finalize pelo WhatsApp
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Nome Completo *</Label>
            <Input
              id="name"
              type="text"
              placeholder="Seu nome"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="email">E-mail *</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="phone">Telefone *</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Ex: +55 (85) 99999-9999"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="message">Mensagem (opcional)</Label>
            <Textarea
              id="message"
              placeholder="Descreva sua proposta ou dúvidas..."
              rows={4}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-success hover:bg-success/90 text-success-foreground"
          >
            <Phone className="w-4 h-4 mr-2" />
            {submitting ? "Enviando..." : "Continuar no WhatsApp"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ProposalForm;
