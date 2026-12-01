import { Plus, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dashboardApi } from "@/lib/api";
import { useModels, useModel } from "@/hooks/useModels";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const Models = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: modelsData, isLoading } = useModels();
  const models = modelsData?.data || [];

  const deleteModelMutation = useMutation({
    mutationFn: (id: string) => dashboardApi.deleteModel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['models'] });
    }
  });

  const handleDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir este modelo?")) {
      deleteModelMutation.mutate(id);
    }
  };

  if (isLoading) return <p>Carregando modelos...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Modelos</h2>
          <p className="text-muted-foreground">Gerencie os modelos de produto</p>
        </div>
        <Button onClick={() => navigate("add")} className="gap-2 self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Adicionar modelo
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de modelos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead className="hidden sm:table-cell">Slug</TableHead>
                  <TableHead className="hidden lg:table-cell">Descrição</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {models.map((model: any) => (
                    <TableRow key={model.id}>
                      <TableCell className="font-medium">{model.name}</TableCell>
                      <TableCell className="hidden sm:table-cell">{model.slug}</TableCell>
                      <TableCell className="hidden lg:table-cell">{model.description || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 shrink-0">
                          <Button variant="ghost" size="sm" onClick={() => navigate(`edit/${model.id}`)}>
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(model.id)}>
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

export default Models;
