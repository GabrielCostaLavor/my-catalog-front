import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { dashboardApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Characteristic, CharacteristicResponse } from "@/lib/types/api";

const EditCharacteristic = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    name: '',
    value_type: 'text',
    is_search: false,
  });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCharacteristic = async () => {
      try {
        const response = await dashboardApi.getCharacteristic(id);
        const data: CharacteristicResponse = response.data;
        
        if (data.data) {
          const characteristic = data.data as Characteristic;
          setFormData({
            name: characteristic.name || '',
            value_type: characteristic.value_type || 'text',
            is_search: Boolean(characteristic.is_search),
          });
        }
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || 'Ocorreu um erro ao carregar a característica';
        toast({
          variant: "destructive",
          title: "Erro",
          description: errorMessage,
        });
        navigate("/dashboard/characteristics");
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchCharacteristic();
    }
  }, [id, toast, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData({
      ...formData,
      [id]: value
    });
  };

  const handleSelectChange = (value: string) => {
    setFormData({
      ...formData,
      value_type: value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await dashboardApi.updateCharacteristic(id, {       
        name: formData.name,
        is_search: formData.is_search
      });
      const data: CharacteristicResponse = response.data;
      
      toast({
        title: "Sucesso",
        description: data.message || 'Característica atualizada com sucesso',
      });
      
      navigate("/dashboard/characteristics");
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'Ocorreu um erro ao atualizar a característica';
      toast({
        variant: "destructive",
        title: "Erro",
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate("/dashboard/characteristics")} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Voltar para Características
      </Button>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">Editar Característica</h2>
        <p className="text-muted-foreground">Atualize os detalhes da característica</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Característica</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input 
                id="name" 
                placeholder="Digite o nome da característica" 
                value={formData.name} 
                onChange={handleChange} 
                required 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="value_type">Tipo de Valor</Label>
              <Select value={formData.value_type} onValueChange={handleSelectChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo de valor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Texto</SelectItem>
                  <SelectItem value="number">Número</SelectItem>
                  <SelectItem value="boolean">Booleano</SelectItem>
                  <SelectItem value="color">Cor</SelectItem>
                  <SelectItem value="date">Data</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_search"
                checked={formData.is_search}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, is_search: Boolean(checked) }))
                }
              />
              <Label htmlFor="is_search">Disponível nos filtros públicos</Label>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Atualizando..." : "Atualizar Característica"}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate("/dashboard/characteristics")} disabled={isSubmitting}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditCharacteristic;
