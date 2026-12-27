import { Plus, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dashboardApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Characteristic, CharacteristicResponse } from "@/lib/types/api";

const Characteristics = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);

  useEffect(() => {
    const fetchCharacteristics = async () => {
      try {
        const response = await dashboardApi.getCharacteristics();
        const data: CharacteristicResponse = response.data;
        
        if (Array.isArray(data.data)) {
          setCharacteristics(data.data as Characteristic[]);
        }
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || 'Ocorreu um erro ao carregar as características';
        toast({
          variant: "destructive",
          title: "Erro",
          description: errorMessage,
        });
      }
    };
    fetchCharacteristics();
  }, [toast]);

  const handleToggleActive = async (id: string, is_active: boolean) => {
    try {
      await dashboardApi.updateCharacteristic(id, { is_active });
      setCharacteristics((prev) => prev.map((char) => (char.id === id ? { ...char, is_active } : char)));
      toast({ title: "Sucesso", description: is_active ? "Característica ativada" : "Característica desativada" });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: error?.response?.data?.message || "Ocorreu um erro ao alterar a característica",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja deletar esta característica?')) {
      try {
        const response = await dashboardApi.deleteCharacteristic(id);
        const data: CharacteristicResponse = response.data;
        
        setCharacteristics(characteristics.filter(char => char.id !== id));
        
        toast({
          title: "Sucesso",
          description: data.message || 'Característica deletada com sucesso',
        });
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || 'Ocorreu um erro ao deletar a característica';
        toast({
          variant: "destructive",
          title: "Erro",
          description: errorMessage,
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Características</h2>
          <p className="text-muted-foreground">Gerencie as características dos produtos</p>
        </div>
        <Button onClick={() => navigate("add")} className="gap-2 self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Adicionar Característica
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Características</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Ativa</TableHead>
                  <TableHead className="hidden sm:table-cell">Busca em filtros</TableHead>
                  <TableHead className="hidden md:table-cell">Criada em</TableHead>
                  <TableHead className="hidden lg:table-cell">Produtos</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {characteristics.map((characteristic) => (
                  <TableRow key={characteristic.id}>
                    <TableCell className="font-medium">{characteristic.name}</TableCell>
                    <TableCell>
                      <Switch
                        checked={characteristic.is_active !== false}
                        onCheckedChange={(checked) => handleToggleActive(characteristic.id, checked)}
                        aria-label={`Ativar ${characteristic.name}`}
                      />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {characteristic.is_search ? (
                        <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                          Ativado
                        </Badge>
                      ) : (
                        <Badge variant="outline">Desativado</Badge>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {characteristic.created_at
                        ? new Date(characteristic.created_at).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                      {characteristic.products?.length || 0}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 shrink-0">
                        <Button variant="ghost" size="sm" onClick={() => navigate(`edit/${characteristic.id}`)}>
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(characteristic.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Characteristics;
