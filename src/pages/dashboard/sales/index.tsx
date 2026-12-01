import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { dashboardApi } from "@/lib/api";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { IProduct } from "@/lib/types/api";
import { Link } from "react-router-dom";
import { useFacebookPixel } from "@/lib/fb";

const NEW_CLIENT = "__new_client__";

const SalesPage = () => {
  const { trackEcommerceEvent } = useFacebookPixel();
  const [sales, setSales] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [salesUnavailable, setSalesUnavailable] = useState(false);
  const [form, setForm] = useState<any>({
    client_id: NEW_CLIENT,
    client: { name: "", email: "", phone: "" },
    product_id: "",
    price: "",
    total_gross: "",
    total_net: "",
    is_financed: false,
    is_installments: false,
    installment_count: "",
    installment_value: "",
    down_payment: "",
    financed_amount: "",
    finance_institution: "",
    notes: "",
  });

  const loadData = async () => {
    try {
      const [salesRes, clientsRes, productsRes] = await Promise.all([
        dashboardApi.getSales().catch((err) => {
          if (err?.response?.status === 404) {
            setSalesUnavailable(true);
            return null;
          }
          throw err;
        }),
        dashboardApi.getClients(),
        dashboardApi.getProducts({ page: 1, limit: 100 }),
      ]);
      if (salesRes?.data?.data) {
        setSales(salesRes.data?.data || []);
      }
      setClients(clientsRes.data?.data || []);
      const prodItems = productsRes.data?.data?.items ?? productsRes.data?.data ?? [];
      setProducts(prodItems as IProduct[]);
    } catch (error) {
      console.error("Erro ao carregar dados de vendas", error);
      toast.error("Erro ao carregar dados de vendas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedProductPrice = useMemo(() => {
    const prod = products.find((p) => p.id === form.product_id);
    return prod?.price ?? 0;
  }, [form.product_id, products]);

  const handleCreateSale = async () => {
    if (!form.product_id || !form.total_gross || !form.total_net) {
      toast.error("Selecione produto e valores");
      return;
    }

    const payload: any = {
      client_id: form.client_id && form.client_id !== NEW_CLIENT ? form.client_id : undefined,
      client:
        form.client_id === NEW_CLIENT && form.client.name && form.client.email && form.client.phone
          ? form.client
          : undefined,
      items: [
        {
          product_id: form.product_id,
          price: Number(form.price || selectedProductPrice || 0),
        },
      ],
      total_gross: Number(form.total_gross),
      total_net: Number(form.total_net),
      is_financed: !!form.is_financed,
      is_installments: !!form.is_installments,
      installment_count: form.installment_count ? Number(form.installment_count) : undefined,
      installment_value: form.installment_value ? Number(form.installment_value) : undefined,
      down_payment: form.down_payment ? Number(form.down_payment) : undefined,
      financed_amount: form.financed_amount ? Number(form.financed_amount) : undefined,
      finance_institution: form.finance_institution || undefined,
      notes: form.notes || undefined,
    };

    try {
      await dashboardApi.createSale(payload);
      
      // Disparar evento Purchase para Meta Business
      const selectedProduct = products.find(p => p.id === form.product_id);
      
      trackEcommerceEvent('Purchase', {
        value: Number(form.total_net),
        currency: 'BRL',
        content_ids: [form.product_id],
        content_name: selectedProduct?.name || 'Produto',
        content_type: 'product',
        num_items: 1
      });
      
      toast.success("Venda registrada");
      setOpen(false);
      setForm({
        client_id: NEW_CLIENT,
        client: { name: "", email: "", phone: "" },
        product_id: "",
        price: "",
        total_gross: "",
        total_net: "",
        is_financed: false,
        is_installments: false,
        installment_count: "",
        installment_value: "",
        down_payment: "",
        financed_amount: "",
        finance_institution: "",
        notes: "",
      });
      loadData();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao registrar venda");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Vendas</h2>
          <p className="text-muted-foreground">Registre e acompanhe vendas.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Novo registro</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Adicionar Venda</DialogTitle>
              <DialogDescription>Preencha os dados para registrar a venda.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cliente existente</Label>
                <Select
                  value={form.client_id}
                  onValueChange={(v) => setForm((f: any) => ({ ...f, client_id: v, client: { name: "", email: "", phone: "" } }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem value={NEW_CLIENT}>Novo cliente</SelectItem>
                    {clients.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} - {c.email}
                      </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
              </div>
              {form.client_id === NEW_CLIENT && (
                <>
                  <div className="space-y-2">
                    <Label>Nome</Label>
                    <Input
                      value={form.client.name}
                      onChange={(e) => setForm((f: any) => ({ ...f, client: { ...f.client, name: e.target.value } }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      value={form.client.email}
                      onChange={(e) => setForm((f: any) => ({ ...f, client: { ...f.client, email: e.target.value } }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Telefone</Label>
                    <Input
                      value={form.client.phone}
                      onChange={(e) => setForm((f: any) => ({ ...f, client: { ...f.client, phone: e.target.value } }))}
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label>Produto</Label>
                <Select
                  value={form.product_id}
                  onValueChange={(v) => setForm((f: any) => ({ ...f, product_id: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} - R$ {Number(p.price || 0).toLocaleString("pt-BR")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Preço do item</Label>
                <Input
                  type="number"
                  value={form.price || selectedProductPrice}
                  onChange={(e) => setForm((f: any) => ({ ...f, price: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Total Bruto</Label>
                <Input
                  type="number"
                  value={form.total_gross}
                  onChange={(e) => setForm((f: any) => ({ ...f, total_gross: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Total Líquido</Label>
                <Input
                  type="number"
                  value={form.total_net}
                  onChange={(e) => setForm((f: any) => ({ ...f, total_net: e.target.value }))}
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={form.is_financed}
                  onCheckedChange={(checked) => setForm((f: any) => ({ ...f, is_financed: !!checked }))}
                />
                <Label>Financiado</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={form.is_installments}
                  onCheckedChange={(checked) => setForm((f: any) => ({ ...f, is_installments: !!checked }))}
                />
                <Label>Parcelado</Label>
              </div>
              <div className="space-y-2">
                <Label>Parcelas</Label>
                <Input
                  type="number"
                  value={form.installment_count}
                  onChange={(e) => setForm((f: any) => ({ ...f, installment_count: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Valor Parcela</Label>
                <Input
                  type="number"
                  value={form.installment_value}
                  onChange={(e) => setForm((f: any) => ({ ...f, installment_value: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Entrada</Label>
                <Input
                  type="number"
                  value={form.down_payment}
                  onChange={(e) => setForm((f: any) => ({ ...f, down_payment: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Valor financiado</Label>
                <Input
                  type="number"
                  value={form.financed_amount}
                  onChange={(e) => setForm((f: any) => ({ ...f, financed_amount: e.target.value }))}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Instituição financeira</Label>
                <Input
                  value={form.finance_institution}
                  onChange={(e) => setForm((f: any) => ({ ...f, finance_institution: e.target.value }))}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Observações</Label>
                <Input
                  value={form.notes}
                  onChange={(e) => setForm((f: any) => ({ ...f, notes: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreateSale}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p>Carregando...</p>
      ) : salesUnavailable ? (
        <p className="text-sm text-muted-foreground">Endpoint de vendas indisponível.</p>
      ) : (
        <div className="grid gap-4">
          {sales.map((sale) => (
            <Card key={sale.id}>
              <CardHeader className="flex items-center justify-between flex-row">
                <div>
                  <CardTitle>{sale.client?.name || "Cliente não informado"}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {sale.client?.email} {sale.client?.phone && `- ${sale.client.phone}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Bruto: R$ {Number(sale.total_gross).toLocaleString("pt-BR")}</p>
                  <p className="text-sm text-muted-foreground">Líquido: R$ {Number(sale.total_net).toLocaleString("pt-BR")}</p>
                  <p className="text-sm text-muted-foreground">Status: {sale.status}</p>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm">
                  Financiado: {sale.is_financed ? "Sim" : "Não"} | Parcelado: {sale.is_installments ? "Sim" : "Não"}
                </p>
                <div className="text-sm text-muted-foreground">
                  {sale.items?.map((item: any) => (
                    <div key={item.id}>
                      Produto: {item.product?.name || item.product_id} - R$ {Number(item.price).toLocaleString("pt-BR")}
                    </div>
                  ))}
                </div>
                {sale.notes && <p className="text-sm text-muted-foreground whitespace-pre-line">{sale.notes}</p>}
                <div className="flex justify-end">
                  <Link to={`/dashboard/sales/${sale.id}`}>
                    <Button variant="outline" size="sm">Ver detalhes</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SalesPage;
