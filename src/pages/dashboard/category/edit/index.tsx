import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { dashboardApi } from "@/lib/api";
import UploadMedia from "@/components/upload-media";
import { useToast } from "@/hooks/use-toast";
import { resolveImageUrl } from "@/lib/utils";

const EditCategory = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image: ''
  });
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await dashboardApi.getCategory(id);
        const category = response.data.data;
        setFormData({
          name: category.name || '',
          slug: category.slug || '',
          description: category.description || '',
          image: category.image || ''
        });
        if (category.image) {
          setImageUrl(category.image);
        }
      } catch (error) {
        console.error("Erro ao buscar categoria:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchCategory();
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleUpload = async (formData: FormData) => {
    setUploading(true);
    try {
      const response = await dashboardApi.uploadFile(formData);
      setImageUrl(response.data.data.url);
      setFormData(prev => ({ ...prev, image: response.data.data.url }));
      toast({
        title: "Sucesso",
        description: "Imagem enviada com sucesso!",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao enviar imagem",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dashboardApi.updateCategory(id, formData);
      navigate("/dashboard/categories/");
    } catch (error) {
      console.error("Erro ao atualizar categoria:", error);
    }
  };

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate("/dashboard/categories/")} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Voltar para Categorias
      </Button>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">Editar Categoria</h2>
        <p className="text-muted-foreground">Atualize os detalhes da categoria</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" placeholder="Digite o nome da categoria" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input id="slug" placeholder="Digite o slug da categoria" value={formData.slug} onChange={handleChange} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea id="description" placeholder="Digite a descrição da categoria" rows={4} value={formData.description} onChange={handleChange} />
            </div>
            <div className="space-y-2">
              <Label>Enviar Imagem</Label>
              <UploadMedia
                onUpload={handleUpload}
                className="w-full"
              >
                <Button type="button" variant="outline" className="w-full gap-2" disabled={uploading}>
                  <Upload className="h-4 w-4" />
                  {uploading ? "Enviando..." : "Enviar Imagem"}
                </Button>
              </UploadMedia>
              {imageUrl && (
                <img src={resolveImageUrl(imageUrl)} alt="Imagem enviada" className="max-w-xs mt-2" />
              )}
            </div>
            <div className="flex gap-4">
              <Button type="submit">Atualizar Categoria</Button>
              <Button type="button" variant="outline" onClick={() => navigate("/dashboard/categories/")}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditCategory;
