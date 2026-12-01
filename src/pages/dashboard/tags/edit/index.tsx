import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dashboardApi } from "@/lib/api";

const EditTag = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    name: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTag = async () => {
      try {
        const response = await dashboardApi.getTag(id);
        const tag = response.data.data;
        setFormData({
          name: tag.name || ''
        });
      } catch (error) {
        console.error("Erro ao buscar tag:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchTag();
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData({
      ...formData,
      [id]: value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dashboardApi.updateTag(id, formData);
      navigate("/dashboard/tags");
    } catch (error) {
      console.error("Erro ao atualizar tag:", error);
    }
  };

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate("/dashboard/tags")} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Voltar para Tags
      </Button>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">Editar Tag</h2>
        <p className="text-muted-foreground">Atualize os detalhes da tag</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Tag</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input 
                id="name" 
                placeholder="Digite o nome da tag" 
                value={formData.name} 
                onChange={handleChange} 
                required 
              />
            </div>
            <div className="flex gap-4">
              <Button type="submit">Atualizar Tag</Button>
              <Button type="button" variant="outline" onClick={() => navigate("/dashboard/tags")}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditTag;
