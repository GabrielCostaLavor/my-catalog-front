import { Plus, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { dashboardApi } from "@/lib/api";
import { useProducts, useProduct } from "@/hooks/useProducts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const Products = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: productsData, isLoading } = useProducts();
  const products = productsData?.data?.items || [];


  const deleteProductMutation = useMutation({
    mutationFn: (id: string) => dashboardApi.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const handleDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir este produto?")) {
      deleteProductMutation.mutate(id);
    }
  };

  if (isLoading) return <p>Carregando produtos...</p>;
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Produtos</h2>
        <p className="text-muted-foreground">Gerencie seu inventário de produtos</p>
      </div>

      <Button onClick={() => navigate("add")} className="gap-2">
        <Plus className="h-4 w-4" />
        Adicionar Produto
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Produtos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead className="hidden sm:table-cell">Slug</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead className="hidden lg:table-cell">Descrição</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product: any) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="hidden sm:table-cell">{product.slug}</TableCell>
                      <TableCell>{product.price ? `R$ ${product.price}` : '-'}</TableCell>
                      <TableCell className="hidden lg:table-cell">{product.description || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 shrink-0">
                          <Button variant="ghost" size="sm" onClick={() => navigate(`edit/${product.id}`)}>
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(product.id)}>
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

export default Products;
