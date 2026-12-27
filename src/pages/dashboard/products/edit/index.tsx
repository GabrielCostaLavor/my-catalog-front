import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft, X, Plus, Search, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

import { dashboardApi } from "@/lib/api";
import UploadMedia from "@/components/upload-media";
import { useToast } from "@/hooks/use-toast";
import { resolveImageUrl } from "@/lib/utils";

interface Tag {
  id: string;
  name: string;
}

interface Characteristic {
  id: string;
  name: string;
  value_type?: string;
}

interface SelectedTag {
  tag_id: string;
  name: string;
  is_deleted?: boolean;
}

interface SelectedCharacteristic {
  characteristic_id: string;
  value: string;
  name: string;
  is_deleted?: boolean;
}

type ProductImage = {
  id: string;
  url: string;
  isDefault: boolean;
  attachementId?: string;
  isNew: boolean;
  isDeleted?: boolean;
};

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    price: "",
    model_id: "",
  });

  const [uploading, setUploading] = useState(false);

  const [models, setModels] = useState<any[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);

  const [selectedTags, setSelectedTags] = useState<SelectedTag[]>([]);
  const [selectedCharacteristics, setSelectedCharacteristics] = useState<
    SelectedCharacteristic[]
  >([]);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [relatedSearch, setRelatedSearch] = useState("");
  const [relatedSuggestions, setRelatedSuggestions] = useState<any[]>([]);
  const [searchingRelated, setSearchingRelated] = useState(false);
  const [options, setOptions] = useState<string[]>([]);

  const [images, setImages] = useState<ProductImage[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [tagSearch, setTagSearch] = useState("");
  const [charSearch, setCharSearch] = useState("");
  const [modelSearch, setModelSearch] = useState("");
  const [optionInput, setOptionInput] = useState("");
  const [openTagPopover, setOpenTagPopover] = useState(false);
  const [openCharPopover, setOpenCharPopover] = useState(false);
  const [openModelPopover, setOpenModelPopover] = useState(false);
  const [openRelatedPopover, setOpenRelatedPopover] = useState(false);

  const [searchingTags, setSearchingTags] = useState(false);
  const [searchingChars, setSearchingChars] = useState(false);
  const [searchingModels, setSearchingModels] = useState(false);
  const [searchedTags, setSearchedTags] = useState<Tag[]>([]);
  const [searchedChars, setSearchedChars] = useState<Characteristic[]>([]);
  const [searchedModels, setSearchedModels] = useState<any[]>([]);

  const visibleImages = images.filter((img) => !img.isDeleted);
  const visibleTags = selectedTags.filter((t) => !t.is_deleted);
  const visibleCharacteristics = selectedCharacteristics.filter(
    (c) => !c.is_deleted
  );

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    if (tagSearch.trim()) {
      const timeoutId = setTimeout(async () => {
        setSearchingTags(true);
        try {
          const response = await dashboardApi.searchTags(tagSearch);
          setSearchedTags(response.data.data || []);
        } catch (error) {
          console.error("Erro ao buscar tags:", error);
          setSearchedTags([]);
        } finally {
          setSearchingTags(false);
        }
      }, 300);

      return () => clearTimeout(timeoutId);
    } else {
      setSearchedTags([]);
    }
  }, [tagSearch]);

  useEffect(() => {
    if (charSearch.trim()) {
      const timeoutId = setTimeout(async () => {
        setSearchingChars(true);
        try {
          const response = await dashboardApi.searchCharacteristics(charSearch);
          setSearchedChars(response.data.data || []);
        } catch (error) {
          console.error("Erro ao buscar características:", error);
          setSearchedChars([]);
        } finally {
          setSearchingChars(false);
        }
      }, 300);

      return () => clearTimeout(timeoutId);
    } else {
      setSearchedChars([]);
    }
  }, [charSearch]);

  useEffect(() => {
    if (modelSearch.trim()) {
      const timeoutId = setTimeout(async () => {
        setSearchingModels(true);
        try {
          const response = await dashboardApi.searchModels(modelSearch);
          setSearchedModels(response.data.data || []);
        } catch (error) {
          console.error("Erro ao buscar modelos:", error);
          setSearchedModels([]);
        } finally {
          setSearchingModels(false);
        }
      }, 300);

      return () => clearTimeout(timeoutId);
    } else {
      setSearchedModels([]);
    }
  }, [modelSearch]);

  useEffect(() => {
    if (relatedSearch.trim()) {
      const timeoutId = setTimeout(async () => {
        setSearchingRelated(true);
        try {
          const response = await dashboardApi.searchProducts(relatedSearch);
          setRelatedSuggestions(response.data.data || []);
        } catch (error) {
          console.error("Erro ao buscar produtos:", error);
          setRelatedSuggestions([]);
        } finally {
          setSearchingRelated(false);
        }
      }, 300);

      return () => clearTimeout(timeoutId);
    } else {
      setRelatedSuggestions([]);
    }
  }, [relatedSearch]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [productRes, modelsRes, tagsRes, charsRes] = await Promise.all([
        dashboardApi.getProduct(id!),
        dashboardApi.getModels(),
        dashboardApi.getTags(),
        dashboardApi.getCharacteristics(),
      ]);

      const product = productRes.data.data;

      setFormData({
        name: product.name || "",
        slug: product.slug || "",
        description: product.description || "",
        price: product.price?.toString() || "",
        model_id:
          product.model_id ||
          product.product_models?.[0]?.model_id ||
          "",
      });

      if (
        product.product_attachements &&
        Array.isArray(product.product_attachements)
      ) {
        const imgs: ProductImage[] = product.product_attachements.map(
          (pa: any) => ({
            id: pa.id,
            url: pa.attachement.media_url,
            isDefault: pa.is_default,
            attachementId: pa.attachement.id,
            isNew: false,
          })
        );
        setImages(imgs);

        if (imgs.length > 0) {
          const defaultIndex = imgs.findIndex((img) => img.isDefault);
          setCurrentImageIndex(defaultIndex >= 0 ? defaultIndex : 0);
        }
      }

      if (product.tags && Array.isArray(product.tags)) {
        setSelectedTags(
          product.tags.map((pt: any) => ({
            tag_id: pt.tag_id,
            name: pt.tag?.name || "",
            is_deleted: false,
          }))
        );
      }

      if (product.characteristics && Array.isArray(product.characteristics)) {
        setSelectedCharacteristics(
          product.characteristics.map((pc: any) => ({
            characteristic_id: pc.characteristic_id,
            value: pc.value || "",
            name: pc.characteristic?.name || "",
            is_deleted: false,
          }))
        );
      }

      if (product.options) {
        if (Array.isArray(product.options)) {
          setOptions(product.options);
        } else if (typeof product.options === "string") {
          try {
            const parsed = JSON.parse(product.options);
            setOptions(Array.isArray(parsed) ? parsed : []);
          } catch {
            setOptions([]);
          }
        }
      }

      if (product.product_related && Array.isArray(product.product_related)) {
        setRelatedProducts(
          product.product_related.map((rel: any) => rel.related_product)
        );
      }

      setModels(modelsRes.data.data || []);
      setTags(((tagsRes.data.data as any) || []).filter((t: any) => t.is_active !== false));
      setCharacteristics((charsRes.data.data || []).filter((c: any) => c.is_active !== false));
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      toast({
        title: "Erro",
        description: "Erro ao carregar dados do produto",
        variant: "destructive",
      });
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSelectChange = (value: string, field: string) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const addTag = (tag: Tag) => {
    if (!selectedTags.find((t) => t.tag_id === tag.id && !t.is_deleted)) {
      setSelectedTags((prev) => [
        ...prev,
        { tag_id: tag.id, name: tag.name, is_deleted: false },
      ]);
    }
    setOpenTagPopover(false);
    setTagSearch("");
  };

  const removeTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.map((t) =>
        t.tag_id === tagId ? { ...t, is_deleted: true } : t
      )
    );
  };

  const addCharacteristic = (char: Characteristic) => {
    if (
      !selectedCharacteristics.find(
        (c) => c.characteristic_id === char.id && !c.is_deleted
      )
    ) {
      setSelectedCharacteristics((prev) => [
        ...prev,
        {
          characteristic_id: char.id,
          value: "",
          name: char.name,
          is_deleted: false,
        },
      ]);
    }
    setOpenCharPopover(false);
    setCharSearch("");
  };

  const removeCharacteristic = (charId: string) => {
    setSelectedCharacteristics((prev) =>
      prev.map((c) =>
        c.characteristic_id === charId ? { ...c, is_deleted: true } : c
      )
    );
  };

  const updateCharacteristicValue = (charId: string, value: string) => {
    setSelectedCharacteristics((prev) =>
      prev.map((c) =>
        c.characteristic_id === charId ? { ...c, value } : c
      )
    );
  };

  const addOption = () => {
    if (optionInput.trim() && !options.includes(optionInput.trim())) {
      setOptions([...options, optionInput.trim()]);
      setOptionInput("");
    }
  };

  const removeOption = (option: string) => {
    setOptions(options.filter((o) => o !== option));
  };

  const handleUpload = async (formDataUpload: FormData) => {
    setUploading(true);
    try {
      const response = await dashboardApi.uploadFile(formDataUpload);
      const url = response.data.data.url as string;

      setImages((prev) => {
        const hasDefault = prev.some(
          (img) => img.isDefault && !img.isDeleted
        );

        const newImages: ProductImage[] = [
          ...prev,
          {
            id: crypto.randomUUID(),
            url,
            isDefault: !hasDefault,
            isNew: true,
          },
        ];

        if (!visibleImages.length) {
          setCurrentImageIndex(0);
        }

        return newImages;
      });

      toast({
        title: "Sucesso",
        description: "Imagem enviada com sucesso!",
      });
    } catch (error) {
      console.error("Erro ao enviar arquivo:", error);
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
    setLoading(true);

    try {
      const medias_update = images
        .filter((img) => !img.isNew && img.attachementId)
        .map((img) => ({
          attachement_id: img.attachementId!,
          is_default: img.isDefault,
          is_deleted: !!img.isDeleted,
        }));

      const medias = images
        .filter((img) => img.isNew && !img.isDeleted)
        .map((img) => ({
          url: img.url,
          is_default: img.isDefault,
        }));

      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        tags: selectedTags.map(({ name, ...tag }) => tag),
        characteristics: selectedCharacteristics.map(
          ({ name, ...char }) => char
        ),
        options: options.length > 0 ? options : undefined,
        medias_update,
        medias,
        related_products: relatedProducts.map((p) => p.id),
      };

      await dashboardApi.updateProduct(id!, productData);

      toast({
        title: "Sucesso",
        description: "Produto atualizado com sucesso!",
      });

      navigate("/dashboard/products");
    } catch (error: any) {
      console.error("Erro ao atualizar produto:", error);
      toast({
        title: "Erro",
        description:
          error.response?.data?.message || "Erro ao atualizar produto",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredTags =
    tagSearch.trim().length > 0
      ? searchedTags.filter(
          (tag) => !visibleTags.find((st) => st.tag_id === tag.id)
        )
      : tags.filter((tag) => !visibleTags.find((st) => st.tag_id === tag.id));

  const filteredCharacteristics =
    charSearch.trim().length > 0
      ? searchedChars.filter(
          (char) =>
            !visibleCharacteristics.find(
              (sc) => sc.characteristic_id === char.id
            )
        )
      : characteristics.filter(
          (char) =>
            !visibleCharacteristics.find(
              (sc) => sc.characteristic_id === char.id
            )
        );

  const filteredRelated =
    relatedSearch.trim().length > 0 ? relatedSuggestions : [];

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Carregando...</p>
      </div>
    );
  }

  const currentImage = visibleImages[currentImageIndex];

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate("/dashboard/products")}
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para Produtos
      </Button>

      <div>
        <h2 className="text-3xl font-bold tracking-tight">Editar Produto</h2>
        <p className="text-muted-foreground">
          Atualizar informações do produto
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nome *</Label>
                <Input
                  id="name"
                  placeholder="Digite o nome do produto"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  placeholder="Digite o slug do produto"
                  value={formData.slug}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Preço *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model_id">Modelo *</Label>
                <Popover
                  open={openModelPopover}
                  onOpenChange={setOpenModelPopover}
                >
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <Search className="mr-2 h-4 w-4" />
                      {formData.model_id
                        ? models.find((m: any) => m.id === formData.model_id)
                            ?.name
                        : "Buscar modelo..."}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandInput
                        placeholder="Buscar modelo..."
                        value={modelSearch}
                        onValueChange={setModelSearch}
                      />
                      <CommandEmpty>
                        {searchingModels
                          ? "Buscando..."
                          : modelSearch.trim().length > 0
                          ? "Nenhum modelo encontrado."
                          : "Digite para buscar modelos..."}
                      </CommandEmpty>
                      <CommandGroup className="max-h-64 overflow-auto">
                        {(modelSearch.trim().length > 0
                          ? searchedModels
                          : models
                        ).map((model: any) => (
                          <CommandItem
                            key={model.id}
                            onSelect={() => {
                              handleSelectChange(model.id, "model_id");
                              setOpenModelPopover(false);
                              setModelSearch("");
                            }}
                          >
                            {model.name}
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
              <Textarea
                id="description"
                placeholder="Digite a descrição do produto"
                rows={4}
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label>Imagens</Label>
              <UploadMedia onUpload={handleUpload} className="w-full">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  disabled={uploading}
                >
                  <Upload className="h-4 w-4" />
                  {uploading ? "Enviando..." : "Enviar Imagem"}
                </Button>
              </UploadMedia>

              {visibleImages.length > 0 && currentImage && (
                <div className="space-y-3 mt-2">
                  <div className="space-y-2">
                    <img
                      src={resolveImageUrl(currentImage.url)}
                      alt="Imagem do produto"
                      className="max-w-xs rounded-md border"
                    />

                    <div className="flex items-center gap-2">
                      <Switch
                        checked={currentImage.isDefault}
                        onCheckedChange={() => {
                          const currentId = currentImage.id;
                          setImages((prev) =>
                            prev.map((img) => ({
                              ...img,
                              isDefault:
                                !img.isDeleted && img.id === currentId,
                            }))
                          );
                        }}
                      />
                      <span className="text-sm text-muted-foreground">
                        Definir como imagem principal
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3 overflow-x-auto pb-2 px-1 pt-2">
                    {visibleImages.map((img, index) => (
                      <div key={img.id} className="relative flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => setCurrentImageIndex(index)}
                          className={`border rounded-lg p-1.5 transition-all hover:shadow-md ${
                            index === currentImageIndex
                              ? "ring-2 ring-primary shadow-lg"
                              : "hover:border-gray-300"
                          }`}
                        >
                          <img
                            src={resolveImageUrl(img.url)}
                            alt=""
                            className="h-12 w-12 object-cover rounded-md"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const targetId = img.id;
                            setImages((prev) => {
                              const target = prev.find(
                                (m) => m.id === targetId
                              );
                              if (!target) return prev;

                              if (target.isNew) {
                                return prev.filter((m) => m.id !== targetId);
                              }

                              return prev.map((m) =>
                                m.id === targetId
                                  ? { ...m, isDeleted: true, isDefault: false }
                                  : m
                              );
                            });
                            setCurrentImageIndex(0);
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Adicionar Tags</Label>
              <Popover open={openTagPopover} onOpenChange={setOpenTagPopover}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <Search className="mr-2 h-4 w-4" />
                    Buscar tags...
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Buscar tag..."
                      value={tagSearch}
                      onValueChange={setTagSearch}
                    />
                    <CommandEmpty>
                      {searchingTags
                        ? "Buscando..."
                        : tagSearch.trim().length > 0
                        ? "Nenhuma tag encontrada."
                        : "Digite para buscar tags..."}
                    </CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                      {filteredTags.map((tag) => (
                        <CommandItem key={tag.id} onSelect={() => addTag(tag)}>
                          {tag.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {visibleTags.length > 0 && (
              <div className="space-y-3">
                <Label>Tags Selecionadas</Label>
                {visibleTags.map((tag) => (
                  <div key={tag.tag_id} className="flex items-center gap-2">
                    <Badge variant="secondary" className="flex-shrink-0">
                      {tag.name}
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTag(tag.tag_id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Características</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Adicionar Características</Label>
              <Popover open={openCharPopover} onOpenChange={setOpenCharPopover}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <Search className="mr-2 h-4 w-4" />
                    Buscar características...
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Buscar característica..."
                      value={charSearch}
                      onValueChange={setCharSearch}
                    />
                    <CommandEmpty>
                      {searchingChars
                        ? "Buscando..."
                        : charSearch.trim().length > 0
                        ? "Nenhuma característica encontrada."
                        : "Digite para buscar características..."}
                    </CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                      {filteredCharacteristics.map((char) => (
                        <CommandItem
                          key={char.id}
                          onSelect={() => addCharacteristic(char)}
                        >
                          {char.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {visibleCharacteristics.length > 0 && (
              <div className="space-y-3">
                <Label>Características Selecionadas</Label>
                {visibleCharacteristics.map((char) => (
                  <div
                    key={char.characteristic_id}
                    className="flex items-center gap-2"
                  >
                    <Badge variant="secondary" className="flex-shrink-0">
                      {char.name}
                    </Badge>
                    <Input
                      placeholder="Valor da característica"
                      value={char.value}
                      onChange={(e) =>
                        updateCharacteristicValue(
                          char.characteristic_id,
                          e.target.value
                        )
                      }
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        removeCharacteristic(char.characteristic_id)
                      }
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Opcionais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Digite um opcional"
                value={optionInput}
                onChange={(e) => setOptionInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addOption();
                  }
                }}
              />
              <Button type="button" onClick={addOption} size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {options.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {options.map((option, index) => (
                  <Badge key={index} variant="outline" className="gap-1">
                    {option}
                    <button
                      type="button"
                      onClick={() => removeOption(option)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Produtos Relacionados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Buscar produto</Label>
              <Popover open={openRelatedPopover} onOpenChange={setOpenRelatedPopover}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <Search className="mr-2 h-4 w-4" />
                    Buscar produto...
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="Digite para buscar..."
                      value={relatedSearch}
                      onValueChange={setRelatedSearch}
                    />
                    <CommandEmpty>
                      {searchingRelated
                        ? "Buscando..."
                        : relatedSearch.trim().length > 0
                        ? "Nenhum produto encontrado."
                        : "Digite para buscar produtos..."}
                    </CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                      {filteredRelated.map((prod) => (
                        <CommandItem
                          key={prod.id}
                          onSelect={() => {
                            if (!relatedProducts.find((p) => p.id === prod.id)) {
                              setRelatedProducts((prev) => [...prev, prod]);
                            }
                            setOpenRelatedPopover(false);
                            setRelatedSearch("");
                          }}
                        >
                          {prod.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {relatedProducts.length > 0 && (
              <div className="space-y-2">
                <Label>Selecionados</Label>
                <div className="flex flex-wrap gap-2">
                  {relatedProducts.map((prod) => (
                    <Badge key={prod.id} variant="outline" className="gap-1">
                      {prod.name}
                      <button
                        type="button"
                        onClick={() =>
                          setRelatedProducts((prev) =>
                            prev.filter((p) => p.id !== prod.id)
                          )
                        }
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Atualizando..." : "Atualizar Produto"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/dashboard/products")}
            disabled={loading}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
