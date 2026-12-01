import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { dashboardApi } from "@/lib/api";
import { toast } from "sonner";

const SaleDetailPage = () => {
  const { id } = useParams();
  const [sale, setSale] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        const response = await dashboardApi.getSale(id);
        setSale(response.data?.data);
      } catch (error) {
        toast.error("Erro ao carregar venda");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Carregando...</p>;
  }

  if (!sale) {
    return <p className="text-sm text-muted-foreground">Venda não encontrada.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Detalhes da Venda</h2>
          <p className="text-muted-foreground">ID: {sale.id}</p>
        </div>
        <Link to="/dashboard/sales">
          <Button variant="outline">Voltar</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resumo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm">Cliente: {sale.client?.name || "N/A"}</p>
          <p className="text-sm">Contato: {[sale.client?.email, sale.client?.phone].filter(Boolean).join(" - ")}</p>
          <p className="text-sm">Status: {sale.status}</p>
          <p className="text-sm">Total Bruto: R$ {Number(sale.total_gross).toLocaleString("pt-BR")}</p>
          <p className="text-sm">Total Líquido: R$ {Number(sale.total_net).toLocaleString("pt-BR")}</p>
          <p className="text-sm">Financiado: {sale.is_financed ? "Sim" : "Não"}</p>
          <p className="text-sm">Parcelado: {sale.is_installments ? "Sim" : "Não"}</p>
          {sale.is_installments && (
            <p className="text-sm">
              Parcelas: {sale.installment_count} x R$ {Number(sale.installment_value || 0).toLocaleString("pt-BR")}
            </p>
          )}
          {sale.down_payment ? (
            <p className="text-sm">Entrada: R$ {Number(sale.down_payment).toLocaleString("pt-BR")}</p>
          ) : null}
          {sale.financed_amount ? (
            <p className="text-sm">Valor financiado: R$ {Number(sale.financed_amount).toLocaleString("pt-BR")}</p>
          ) : null}
          {sale.finance_institution ? (
            <p className="text-sm">Instituição: {sale.finance_institution}</p>
          ) : null}
          {sale.notes ? (
            <p className="text-sm whitespace-pre-line">Observações: {sale.notes}</p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Itens</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          {sale.items?.length ? (
            sale.items.map((item: any) => (
              <div key={item.id} className="border-b last:border-0 pb-2 last:pb-0">
                <p>Produto: {item.product?.name || item.product_id}</p>
                <p>Preço: R$ {Number(item.price).toLocaleString("pt-BR")}</p>
              </div>
            ))
          ) : (
            <p>Nenhum item.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SaleDetailPage;
