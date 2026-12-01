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

const EditBrand = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
    category_id: '',
  });
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [categorySearch, setCategorySearch] = useState("");
  const [openCategoryPopover, setOpenCategoryPopover] = useState(false);

  useEffect(() => {
    const fetchBrand = async () => {
      try {
      const response = await dashboardApi.getBrand(id);
      const brand = response.data.data;
      setFormData({
        name: brand.name || '',
        slug: brand.slug || '',
          description: brand.description || '',
          image: brand.image || '',
          category_id: brand.category_brands?.[0]?.category_id || '',
        });
        if (brand.image) {
          setImageUrl(brand.image);
        }
      } catch (error) {
        console.error("Erro ao buscar marca:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchBrand();
    }
  }, [id]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await dashboardApi.getCategories();
        setCategories(response.data.data || []);
      } catch (error) {
        console.error("Erro ao carregar categorias", error);
      }
    };
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    if (!categorySearch.trim()) return categories;
    return categories.filter((cat) =>
      cat.name.toLowerCase().includes(categorySearch.toLowerCase())
    );
  }, [categories, categorySearch]);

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
    if (!formData.category_id) {
      toast({
        title: "Categoria obrigatória",
        description: "Selecione uma categoria para a marca.",
        variant: "destructive",
      });
      return;
    }
    try {
      await dashboardApi.updateBrand(id, formData);
      navigate("/dashboard/brands");
    } catch (error) {
      console.error("Erro ao atualizar marca:", error);
    }
  };

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate("/dashboard/brands")} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Voltar para Marcas
      </Button>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">Editar Marca</h2>
        <p className="text-muted-foreground">Atualize os detalhes da marca</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Marca</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" placeholder="Digite o nome da marca" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input id="slug" placeholder="Digite o slug da marca" value={formData.slug} onChange={handleChange} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea id="description" placeholder="Digite a descrição da marca" rows={4} value={formData.description} onChange={handleChange} />
            </div>
            <div className="space-y-2">
              <Label>Categoria *</Label>
              <Popover open={openCategoryPopover} onOpenChange={setOpenCategoryPopover}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <Search className="mr-2 h-4 w-4" />
                    {formData.category_id
                      ? categories.find((c) => c.id === formData.category_id)?.name || "Categoria selecionada"
                      : "Buscar categoria..."}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Buscar categoria..."
                      value={categorySearch}
                      onValueChange={setCategorySearch}
                    />
                    <CommandEmpty>Nenhuma categoria encontrada.</CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                      {filteredCategories.map((category) => (
                        <CommandItem
                          key={category.id}
                          onSelect={() => {
                            setFormData((prev) => ({
                              ...prev,
                              category_id: category.id,
                            }));
                            setOpenCategoryPopover(false);
                            setCategorySearch("");
                          }}
                        >
                          {category.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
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
            {/* <div className="space-y-2">
              <Label htmlFor="category_id">Category</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="category1">Category 1</SelectItem>
                  <SelectItem value="category2">Category 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="model_id">Model</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="model1">Model 1</SelectItem>
                  <SelectItem value="model2">Model 2</SelectItem>
                </SelectContent>
              </Select>
            </div> */}
            <div className="flex gap-4">
              <Button type="submit">Atualizar Marca</Button>
              <Button type="button" variant="outline" onClick={() => navigate("/dashboard/brands")}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditBrand;
