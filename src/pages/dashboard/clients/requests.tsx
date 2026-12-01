import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dashboardApi } from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const ClientRequestsPage = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const loadRequests = async () => {
    try {
      const response = await dashboardApi.getClientRequests();
      setRequests(response.data?.data || []);
    } catch (error) {
      console.error("Erro ao buscar solicitações", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      setUpdating(id);
      await dashboardApi.updateClientRequestStatus(id, status);
      toast.success("Status atualizado");
      await loadRequests();
    } catch (error) {
      toast.error("Erro ao atualizar status");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Solicitações de orçamento</h2>
        <p className="text-muted-foreground">Pedidos enviados via site.</p>
      </div>

      {loading ? (
        <p>Carregando...</p>
      ) : (
        <div className="grid gap-4">
          {requests.map((req) => (
            <Card key={req.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{req.client?.name || "Cliente"}</CardTitle>
                  <p className="text-sm text-muted-foreground">{req.client?.email}</p>
                  <p className="text-sm text-muted-foreground">{req.client?.phone}</p>
                </div>
                <Badge>{req.status}</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {req.description || "Sem descrição"}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Alterar status:</span>
                  <Select
                    defaultValue={req.status}
                    onValueChange={(value) => handleStatusChange(req.id, value)}
                    disabled={updating === req.id}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pendente</SelectItem>
                      <SelectItem value="in_progress">Em andamento</SelectItem>
                      <SelectItem value="won">Convertido</SelectItem>
                      <SelectItem value="lost">Perdido</SelectItem>
                      <SelectItem value="cancelled">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClientRequestsPage;
