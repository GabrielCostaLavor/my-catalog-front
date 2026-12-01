import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dashboardApi } from "@/lib/api";

const AddTag = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dashboardApi.createTag(formData);
      navigate("/dashboard/tags");
    } catch (error) {
      console.error("Erro ao criar tag:", error);
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate("/dashboard/tags")} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Voltar para Tags
      </Button>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">Adicionar Tag</h2>
        <p className="text-muted-foreground">Crie uma nova tag</p>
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
              <Button type="submit">Criar Tag</Button>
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

export default AddTag;
