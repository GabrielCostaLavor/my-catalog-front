import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, ChevronRight, Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import UploadMedia from "@/components/upload-media";
import { dashboardApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { BASE_IMAGE_URL } from "@/lib/utils";

type BannerState = {
  id: string;
  attachementId?: string;
  url: string;
  previewUrl: string;
  title: string;
  description: string;
  order: number;
  link?: string;
  isActive: boolean;
  type: "image" | "video";
  isNew?: boolean;
  isDeleted?: boolean;
};

type LogoState = {
  attachementId?: string;
  url?: string;
  previewUrl?: string;
  type?: "image" | "video";
  isNew?: boolean;
  isDeleted?: boolean;
};

const Settings = () => {
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [formData, setFormData] = useState({
    address: "",
    contact_phone: "",
    contact_email: "",
    facebook_pixel_id: "",
    google_tag_id: "",
  });

  const [logoDirty, setLogoDirty] = useState(false);
  const [logo, setLogo] = useState<LogoState | null>(null);

  const [banners, setBanners] = useState<BannerState[]>([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  const visibleBanners = useMemo(
    () => banners.filter((banner) => !banner.isDeleted),
    [banners]
  );

  const orderedBanners = useMemo(() => {
    return [...visibleBanners].sort((a, b) => a.order - b.order);
  }, [visibleBanners]);

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (currentBannerIndex >= orderedBanners.length) {
      setCurrentBannerIndex(orderedBanners.length ? orderedBanners.length - 1 : 0);
    }
  }, [orderedBanners.length, currentBannerIndex]);

  const fetchSettings = async () => {
    setLoadingData(true);
    try {
      const response = await dashboardApi.getPlatformSettings();
      const settings = response.data.data || {};

      setFormData({
        address: settings.address || "",
        contact_phone: settings.contact_phone || "",
        contact_email: settings.contact_email || "",
        facebook_pixel_id: settings.facebook_pixel_id || "",
        google_tag_id: settings.google_tag_id || "",
      });

      if (settings.logo_attachement) {
        setLogo({
          attachementId: settings.logo_attachement.id,
          url: settings.logo_attachement.media_url,
          previewUrl: BASE_IMAGE_URL + settings.logo_attachement.media_url,
          type: settings.logo_attachement.type?.startsWith("video") ? "video" : "image",
          isNew: false,
          isDeleted: false,
        });
      } else {
        setLogo(null);
      }

      const mappedBanners: BannerState[] = (settings.banners || []).map(
        (banner: any, index: number) => ({
          id: banner.id,
          attachementId: banner.attachement_id,
          url: banner.attachement?.media_url || "",
          previewUrl: banner.attachement
            ? BASE_IMAGE_URL + banner.attachement.media_url
            : "",
          title: banner.title || "",
          description: banner.description || "",
          link: banner.link || "",
          order: typeof banner.order === "number" ? banner.order : index,
          isActive: banner.is_active ?? true,
          type: banner.attachement?.type?.startsWith("video") ? "video" : "image",
          isNew: false,
          isDeleted: false,
        })
      );

      setBanners(mappedBanners);
      setCurrentBannerIndex(0);
      setLogoDirty(false);
    } catch (error: any) {
      toast({
        title: "Erro",
        description:
          error?.response?.data?.message ||
          "Erro ao carregar configurações da plataforma",
        variant: "destructive",
      });
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = async (data: FormData) => {
    setUploadingLogo(true);
    try {
      const response = await dashboardApi.uploadFile(data);
      const url = response.data.data.url as string;
      const contentType = response.data.data.contentType || "";
      const mediaType = contentType.startsWith("video") ? "video" : "image";

      if (mediaType === "video") {
        toast({
          title: "Arquivo inválido",
          description: "A logo não pode ser um vídeo.",
          variant: "destructive",
        });
        return;
      }

      setLogo({
        url,
        previewUrl: BASE_IMAGE_URL + url,
        type: mediaType,
        isNew: true,
        isDeleted: false,
      });
      setLogoDirty(true);

      toast({
        title: "Logo enviada",
        description: "Upload realizado com sucesso!",
      });
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error?.response?.data?.message || "Não foi possível fazer upload da logo",
        variant: "destructive",
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleBannerUpload = async (data: FormData) => {
    setUploadingBanner(true);
    try {
      const response = await dashboardApi.uploadFile(data);
      const url = response.data.data.url as string;
      const contentType = response.data.data.contentType || "";
      const mediaType = contentType.startsWith("video") ? "video" : "image";

      setBanners((prev) => {
        const visibleCount = prev.filter((b) => !b.isDeleted).length;
        const newBanner: BannerState = {
          id: crypto.randomUUID(),
          url,
          previewUrl: BASE_IMAGE_URL + url,
          title: "",
          description: "",
          link: "",
          order: visibleCount,
          isActive: true,
          type: mediaType,
          isNew: true,
        };
        return [...prev, newBanner];
      });

      if (!orderedBanners.length) {
        setCurrentBannerIndex(0);
      }

      toast({
        title: "Banner enviado",
        description: "Upload realizado com sucesso!",
      });
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error?.response?.data?.message || "Não foi possível fazer upload do banner",
        variant: "destructive",
      });
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleRemoveBanner = (id: string) => {
    setBanners((prev) => {
      const target = prev.find((b) => b.id === id);
      if (!target) return prev;

      if (target.isNew) {
        return prev.filter((b) => b.id !== id);
      }

      return prev.map((b) =>
        b.id === id ? { ...b, isDeleted: true } : b
      );
    });
    setCurrentBannerIndex(0);
  };

  const handleLogoRemove = () => {
    if (!logo) return;
    setLogo({ ...logo, isDeleted: true });
    setLogoDirty(true);
  };

  const updateBannerField = (
    id: string,
    field: keyof BannerState,
    value: string | number | boolean
  ) => {
    setBanners((prev) =>
      prev.map((banner) =>
        banner.id === id ? { ...banner, [field]: value } : banner
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const bannersUpdate = banners
        .filter((banner) => !banner.isNew && (banner.attachementId || banner.isDeleted))
        .map((banner) => ({
          id: banner.id,
          attachement_id: banner.attachementId,
          title: banner.title,
          description: banner.description,
          link: banner.link,
          order: banner.order,
          is_active: banner.isActive,
          is_deleted: !!banner.isDeleted,
        }));

      const bannersCreate = banners
        .filter((banner) => banner.isNew && !banner.isDeleted)
        .map((banner) => ({
          url: banner.url,
          title: banner.title,
          description: banner.description,
          link: banner.link,
          order: banner.order,
          is_active: banner.isActive,
          type: banner.type,
        }));

      let logoPayload;
      if (logoDirty && logo) {
        if (logo.isDeleted) {
          logoPayload = { is_deleted: true };
        } else if (logo.isNew && logo.url) {
          logoPayload = {
            url: logo.url,
            type: logo.type,
          };
        } else if (logo.attachementId) {
          logoPayload = { attachement_id: logo.attachementId };
        }
      }

      const payload: any = {
        ...formData,
        ...(logoPayload ? { logo: logoPayload } : {}),
        ...(bannersCreate.length ? { banners: bannersCreate } : {}),
        ...(bannersUpdate.length ? { banners_update: bannersUpdate } : {}),
      };

      await dashboardApi.updatePlatformSettings(payload);

      toast({
        title: "Configurações salvas",
        description: "As informações da plataforma foram atualizadas.",
      });

      fetchSettings();
    } catch (error: any) {
      toast({
        title: "Erro",
        description:
          error?.response?.data?.message ||
          "Não foi possível atualizar as configurações",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const currentBanner = orderedBanners[currentBannerIndex];

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Carregando configurações...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Configurações da Plataforma</h2>
        <p className="text-muted-foreground">
          Ajuste banners, logo e informações de contato exibidas na plataforma.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
          <CardTitle>Identidade e Contato</CardTitle>
          <CardDescription>Configure endereço, contato, email e a logo principal.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="address">Endereço</Label>
                <Textarea
                  id="address"
                  name="address"
                  placeholder="Rua, número e cidade"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_phone">Contato (telefone ou WhatsApp)</Label>
                <Input
                  id="contact_phone"
                  name="contact_phone"
                  placeholder="(11) 99999-9999"
                  value={formData.contact_phone}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_email">Email</Label>
                <Input
                  id="contact_email"
                  name="contact_email"
                  type="email"
                  placeholder="contato@empresa.com"
                  value={formData.contact_email}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="facebook_pixel_id">Facebook Pixel ID</Label>
                <Input
                  id="facebook_pixel_id"
                  name="facebook_pixel_id"
                  placeholder="Ex: 1234567890"
                  value={formData.facebook_pixel_id}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="google_tag_id">Google Tag/Analytics ID</Label>
                <Input
                  id="google_tag_id"
                  name="google_tag_id"
                  placeholder="Ex: GTM-XXXXXXXXXX"
                  value={formData.google_tag_id}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label>Logo</Label>
                <div className="flex items-start gap-4">
                  <div className="flex-1 space-y-2">
                    <UploadMedia
                      accept="image/*"
                      onUpload={handleLogoUpload}
                      className="w-full"
                    >
                      <Button type="button" variant="outline" className="w-full gap-2" disabled={uploadingLogo}>
                        {uploadingLogo ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        {uploadingLogo ? "Enviando..." : "Upload da logo"}
                      </Button>
                    </UploadMedia>
                    <p className="text-xs text-muted-foreground">
                      Apenas imagens são aceitas para a logo.
                    </p>
                  </div>

                  {logo && !logo.isDeleted && logo.previewUrl && (
                    <div className="relative h-20 w-20 overflow-hidden rounded-md border bg-muted">
                      <img
                        src={logo.previewUrl}
                        alt="Logo"
                        className="h-full w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleLogoRemove}
                        className="absolute -top-2 -right-2 rounded-full bg-destructive text-destructive-foreground p-1 shadow"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Banners</CardTitle>
            <CardDescription>
              Adicione imagens ou vídeos para o carrossel da plataforma. É possível reordenar,
              ativar/desativar e remover banners.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium">Uploads de banners</p>
                <p className="text-xs text-muted-foreground">
                  Aceita imagens e vídeos. Ao enviar, o banner entra no fim da fila.
                </p>
              </div>

              <UploadMedia onUpload={handleBannerUpload} className="w-full md:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  disabled={uploadingBanner}
                >
                  {uploadingBanner ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {uploadingBanner ? "Enviando..." : "Adicionar banner"}
                </Button>
              </UploadMedia>
            </div>

            <Separator />

            {orderedBanners.length > 0 ? (
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-lg border bg-background">
                  {currentBanner ? (
                    <div className="flex items-center justify-center bg-black/80">
                      {currentBanner.type === "video" ? (
                        <video
                          controls
                          className="w-full max-h-[420px]"
                          src={currentBanner.previewUrl}
                        />
                      ) : (
                        <img
                          src={currentBanner.previewUrl}
                          alt={currentBanner.title || "Banner"}
                          className="w-full max-h-[420px] object-cover"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="flex h-64 items-center justify-center text-muted-foreground">
                      <ImageIcon className="mr-2 h-5 w-5" />
                      Nenhum banner selecionado
                    </div>
                  )}

                  {orderedBanners.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentBannerIndex(
                            (prev) =>
                              (prev - 1 + orderedBanners.length) %
                              orderedBanners.length
                          )
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentBannerIndex((prev) => (prev + 1) % orderedBanners.length)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex gap-3 overflow-x-auto pb-2">
                  {orderedBanners.map((banner, index) => (
                    <button
                      type="button"
                      key={banner.id}
                      onClick={() => setCurrentBannerIndex(index)}
                      className={`relative h-16 w-28 overflow-hidden rounded-md border ${
                        currentBannerIndex === index ? "ring-2 ring-primary" : ""
                      }`}
                    >
                      {banner.type === "video" ? (
                        <video
                          className="h-full w-full object-cover"
                          src={banner.previewUrl}
                          muted
                        />
                      ) : (
                        <img
                          src={banner.previewUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  {orderedBanners.map((banner) => (
                    <div
                      key={banner.id}
                      className="rounded-lg border p-4 shadow-sm backdrop-blur"
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="flex gap-3">
                          <div className="h-20 w-28 overflow-hidden rounded-md border bg-muted">
                            {banner.type === "video" ? (
                              <video
                                className="h-full w-full object-cover"
                                src={banner.previewUrl}
                                muted
                              />
                            ) : (
                              <img
                                src={banner.previewUrl}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="grid gap-2">
                            <div className="grid gap-1">
                              <Label>Título</Label>
                              <Input
                                value={banner.title}
                                onChange={(e) =>
                                  updateBannerField(banner.id, "title", e.target.value)
                                }
                                placeholder="Título opcional"
                              />
                            </div>
                            <div className="grid gap-1">
                              <Label>Link</Label>
                              <Input
                                value={banner.link || ""}
                                onChange={(e) =>
                                  updateBannerField(banner.id, "link", e.target.value)
                                }
                                placeholder="https://seudominio.com.br"
                              />
                            </div>
                            <div className="grid gap-1">
                              <Label>Descrição</Label>
                              <Textarea
                                rows={2}
                                value={banner.description}
                                onChange={(e) =>
                                  updateBannerField(banner.id, "description", e.target.value)
                                }
                                placeholder="Descrição curta do banner"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3 md:w-56">
                          <div className="grid gap-1">
                            <Label>Ordem</Label>
                            <Input
                              type="number"
                              value={banner.order}
                              onChange={(e) =>
                                updateBannerField(
                                  banner.id,
                                  "order",
                                  Number(e.target.value) || 0
                                )
                              }
                            />
                          </div>

                          <div className="flex items-center justify-between rounded-md border px-3 py-2">
                            <div className="space-y-0.5">
                              <p className="text-sm font-medium">Ativo</p>
                              <p className="text-xs text-muted-foreground">
                                Controla se o banner aparece no carrossel.
                              </p>
                            </div>
                            <Switch
                              checked={banner.isActive}
                              onCheckedChange={(value) =>
                                updateBannerField(banner.id, "isActive", value)
                              }
                            />
                          </div>

                          <div className="flex justify-end">
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => handleRemoveBanner(banner.id)}
                              className="w-full"
                            >
                              Remover
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-md border border-dashed text-muted-foreground">
                Nenhum banner adicionado ainda. Envie imagens ou vídeos para começar.
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Salvando..." : "Salvar configurações"}
          </Button>
          <Button type="button" variant="outline" onClick={fetchSettings} disabled={loading}>
            Recarregar
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
