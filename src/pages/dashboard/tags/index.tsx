import { Plus, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { dashboardApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Tag } from "@/lib/types/api";

const Tags = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await dashboardApi.getTags();
        setTags(response.data.data as unknown as Tag[]);
      } catch (error) {
        console.error("Erro ao buscar tags:", error);
      }
    };
    fetchTags();
  }, []);

  const showError = (error: any, fallback: string) =>
    toast({ variant: "destructive", title: "Erro", description: error?.response?.data?.message || fallback });

  const handleToggleActive = async (id: string, is_active: boolean) => {
    try {
      await dashboardApi.updateTag(id, { is_active });
      setTags((prev) => prev.map((tag) => (tag.id === id ? { ...tag, is_active } : tag)));
      toast({ title: "Sucesso", description: is_active ? "Tag ativada" : "Tag desativada" });
    } catch (error) {
      showError(error, "Ocorreu um erro ao alterar a tag");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta tag?")) {
      try {
        await dashboardApi.deleteTag(id);
        setTags(tags.filter(tag => tag.id !== id));
      } catch (error) {
        showError(error, "Ocorreu um erro ao excluir a tag");
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Tags</h2>
          <p className="text-muted-foreground">Gerencie as tags de produtos</p>
        </div>
        <Button onClick={() => navigate("add")} className="gap-2 self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Adicionar Tag
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Tags</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Ativa</TableHead>
                  <TableHead className="hidden sm:table-cell">Criada em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tags.map((tag) => (
                  <TableRow key={tag.id}>
                    <TableCell className="font-medium">{tag.name}</TableCell>
                    <TableCell>
                      <Switch
                        checked={tag.is_active !== false}
                        onCheckedChange={(checked) => handleToggleActive(tag.id, checked)}
                        aria-label={`Ativar ${tag.name}`}
                      />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{new Date(tag.created_at).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 shrink-0">
                        <Button variant="ghost" size="sm" onClick={() => navigate(`edit/${tag.id}`)}>
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(tag.id)}>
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

export default Tags;
