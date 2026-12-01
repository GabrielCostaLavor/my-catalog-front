import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Upload, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { dashboardApi } from "@/lib/api";
import UploadMedia from "@/components/upload-media";
import { useToast } from "@/hooks/use-toast";
import { resolveImageUrl } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";

const EditModel = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    brand_id: '',
    image: ''
  });
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brandSearch, setBrandSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [openBrandPopover, setOpenBrandPopover] = useState(false);
  const [openCategoryPopover, setOpenCategoryPopover] = useState(false);

  useEffect(() => {
    const fetchModel = async () => {
      try {
        const response = await dashboardApi.getModel(id);
        const model = response.data.data;
        setFormData({
          name: model.name || '',
          slug: model.slug || '',
          description: model.description || '',
        brand_id: model.brand_id || '',
          image: model.image || ''
        });
        if (model.image) {
          setImageUrl(model.image);
        }
      } catch (error) {
        console.error("Erro ao buscar modelo:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchBrands = async () => {
      try {
        const response = await dashboardApi.getBrands();
        setBrands(response.data.data || []);
      } catch (error) {
        console.error("Erro ao buscar marcas:", error);
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await dashboardApi.getCategories();
        setCategories(response.data.data || []);
      } catch (error) {
        console.error("Erro ao buscar categorias:", error);
      }
    };

    if (id) {
      fetchModel();
    }
    fetchBrands();
    fetchCategories();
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
    if (!formData.brand_id) {
      toast({
        title: "Marca obrigatória",
        description: "Selecione uma marca para o modelo.",
        variant: "destructive",
      });
      return;
    }
    try {
      await dashboardApi.updateModel(id, formData);
      navigate("/dashboard/models");
    } catch (error) {
      console.error("Erro ao atualizar modelo:", error);
    }
  };

  const filteredBrands = useMemo(() => {
    if (!brandSearch.trim()) return brands;
    return brands.filter((brand) =>
      brand.name.toLowerCase().includes(brandSearch.toLowerCase())
    );
  }, [brands, brandSearch]);

  const filteredCategories = useMemo(() => {
    if (!categorySearch.trim()) return categories;
    return categories.filter((cat) =>
      cat.name.toLowerCase().includes(categorySearch.toLowerCase())
    );
  }, [categories, categorySearch]);

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate("/dashboard/models")} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Voltar para modelos
      </Button>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">Editar modelo</h2>
        <p className="text-muted-foreground">Atualize os detalhes do modelo</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes do modelo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" placeholder="Digite o nome do modelo" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input id="slug" placeholder="Digite o slug do modelo" value={formData.slug} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label>Marca *</Label>
                <Popover open={openBrandPopover} onOpenChange={setOpenBrandPopover}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <Search className="mr-2 h-4 w-4" />
                      {formData.brand_id
                        ? brands.find((b) => b.id === formData.brand_id)?.name || "Marca selecionada"
                        : "Buscar marca..."}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandInput
                        placeholder="Buscar marca..."
                        value={brandSearch}
                        onValueChange={setBrandSearch}
                      />
                      <CommandEmpty>Nenhuma marca encontrada.</CommandEmpty>
                      <CommandGroup className="max-h-64 overflow-auto">
                        {filteredBrands.map((brand) => (
                          <CommandItem
                            key={brand.id}
                            onSelect={() => {
                              setFormData((prev) => ({ ...prev, brand_id: brand.id }));
                              setOpenBrandPopover(false);
                              setBrandSearch("");
                            }}
                          >
                            {brand.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea id="description" placeholder="Digite a descrição do modelo" rows={4} value={formData.description} onChange={handleChange} />
            </div>
            <div className="space-y-2">
              <Label>Enviar imagem</Label>
              <UploadMedia
                onUpload={handleUpload}
                className="w-full"
              >
                <Button type="button" variant="outline" className="w-full gap-2" disabled={uploading}>
                  <Upload className="h-4 w-4" />
                  {uploading ? "Enviando..." : "Enviar imagem"}
                </Button>
              </UploadMedia>
              {imageUrl && (
                <img src={resolveImageUrl(imageUrl)} alt="Imagem enviada" className="max-w-xs mt-2" />
              )}
            </div>
            <div className="flex gap-4">
              <Button type="submit">Atualizar modelo</Button>
              <Button type="button" variant="outline" onClick={() => navigate("/dashboard/models")}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditModel;
