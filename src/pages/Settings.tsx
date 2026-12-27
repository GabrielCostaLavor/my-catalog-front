import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { CompanyConfigContent } from "@/domains/dashboard/company-config/components/company-config-content";
import { useCurrentCompanyId } from "@/domains/dashboard/company/use-current-company";
import { useToast } from "@/hooks/use-toast";
import { dashboardApi } from "@/lib/api";
import { getApiErrorMessage } from "@/shared/lib/api-error";

const EMPTY_CONTACT = {
  address: "",
  contact_phone: "",
  contact_email: "",
  facebook_pixel_id: "",
  google_tag_id: "",
};
type Contact = typeof EMPTY_CONTACT;

const FIELDS: { name: keyof Contact; label: string; type?: string; placeholder: string }[] = [
  { name: "contact_phone", label: "Contato (telefone ou WhatsApp)", placeholder: "(11) 99999-9999" },
  { name: "contact_email", label: "Email", type: "email", placeholder: "contato@empresa.com" },
  { name: "facebook_pixel_id", label: "Facebook Pixel ID", placeholder: "Ex: 1234567890" },
  { name: "google_tag_id", label: "Google Tag/Analytics ID", placeholder: "Ex: GTM-XXXXXXXXXX" },
];

/** Contatos exibidos na loja e códigos de rastreamento. */
const ContactSettings = () => {
  const { toast } = useToast();
  const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const showError = useCallback(
    (error: unknown, fallback: string) =>
      toast({ title: "Erro", description: getApiErrorMessage(error, fallback), variant: "destructive" }),
    [toast],
  );

  useEffect(() => {
    dashboardApi
      .getPlatformSettings()
      .then((response) => {
        const settings = response.data.data ?? {};
        setContact({
          address: settings.address || "",
          contact_phone: settings.contact_phone || "",
          contact_email: settings.contact_email || "",
          facebook_pixel_id: settings.facebook_pixel_id || "",
          google_tag_id: settings.google_tag_id || "",
        });
      })
      .catch((error) => showError(error, "Erro ao carregar as configurações"))
      .finally(() => setLoading(false));
  }, [showError]);

  const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setContact((current) => ({ ...current, [target.name]: target.value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await dashboardApi.updatePlatformSettings(contact);
      toast({ title: "Configurações salvas", description: "Os contatos da loja foram atualizados." });
    } catch (error) {
      showError(error, "Não foi possível atualizar as configurações");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="py-12 text-center text-muted-foreground">Carregando configurações...</p>;

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Contato e rastreamento</CardTitle>
          <CardDescription>Os contatos aparecem na loja, e o telefone recebe os pedidos pelo WhatsApp.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="address">Endereço</Label>
            <Textarea
              id="address"
              name="address"
              placeholder="Rua, número e cidade"
              value={contact.address}
              onChange={handleChange}
              rows={3}
            />
          </div>
          {FIELDS.map(({ name, label, ...input }) => (
            <div key={name} className="space-y-2">
              <Label htmlFor={name}>{label}</Label>
              <Input id={name} name={name} {...input} value={contact[name]} onChange={handleChange} />
            </div>
          ))}
        </CardContent>
      </Card>
      <Button type="submit" disabled={saving}>
        {saving ? "Salvando..." : "Salvar contatos"}
      </Button>
    </form>
  );
};

const Settings = () => {
  const companyId = useCurrentCompanyId();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Configurações</h2>
        <p className="text-muted-foreground">Visual da loja, contatos e rastreamento.</p>
      </div>

      {/* forceMount: trocar de aba não perde o que ainda não foi salvo. */}
      <Tabs defaultValue="store">
        <TabsList>
          <TabsTrigger value="store">Loja</TabsTrigger>
          <TabsTrigger value="contact">Contato e rastreamento</TabsTrigger>
        </TabsList>
        <TabsContent value="store" forceMount className="pt-4 data-[state=inactive]:hidden">
          {companyId && <CompanyConfigContent companyId={companyId} />}
        </TabsContent>
        <TabsContent value="contact" forceMount className="pt-4 data-[state=inactive]:hidden">
          <ContactSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
