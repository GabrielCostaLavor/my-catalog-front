import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { resolveMediaUrl } from "@/lib/utils";
import { getCompanyConfigAction, saveCompanyConfigAction } from "../action/action";
import type { ICompanyConfig, ISaveCompanyConfigPayload } from "../types";
import { BannerItem, type BannerDraft } from "./banner-item";
import { StorePreview } from "./store-preview";
import { ThemePicker } from "./theme-picker";
import { UploadButton } from "./upload-button";

/** Mesmo limite da API. */
const MAX_BANNERS = 20;

interface Draft {
    theme: string;
    logo_url: string | null;
    banners: BannerDraft[];
}

const toDraft = ({ theme, logo_url, banners }: ICompanyConfig): Draft => ({
    theme,
    logo_url,
    banners: banners.map(({ id, order: _order, ...banner }) => ({ ...banner, key: String(id) })),
});

const toPayload = ({ theme, logo_url, banners }: Draft): ISaveCompanyConfigPayload => ({
    theme,
    logo_url,
    banners: banners.map(({ key: _key, ...banner }) => ({
        ...banner,
        title: banner.title?.trim() || null,
        description: banner.description?.trim() || null,
        link: banner.link?.trim() || null,
    })),
});

/** Tema, logo e banners da loja de uma empresa. Usada no painel dela e no /admin. */
export function CompanyConfigContent({ companyId }: { companyId: number }) {
    const [draft, setDraft] = useState<Draft | null>(null);
    /** Última versão salva, para saber se há algo a salvar. */
    const [saved, setSaved] = useState("");
    const [loadError, setLoadError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const reset = useCallback((config: ICompanyConfig) => {
        const next = toDraft(config);
        setDraft(next);
        setSaved(JSON.stringify(toPayload(next)));
    }, []);

    const load = useCallback(async () => {
        setLoadError(null);
        setDraft(null);
        try {
            reset(await getCompanyConfigAction(companyId));
        } catch (error) {
            setLoadError(error instanceof Error ? error.message : "Erro ao carregar as configurações.");
        }
    }, [companyId, reset]);

    useEffect(() => {
        void load();
    }, [load]);

    const changed = useMemo(() => draft !== null && JSON.stringify(toPayload(draft)) !== saved, [draft, saved]);

    const previewConfig = useMemo(
        () =>
            draft && {
                theme: draft.theme,
                logo_url: draft.logo_url,
                banners: draft.banners
                    .filter((banner) => banner.active)
                    .map(({ key, active: _active, ...banner }) => ({ ...banner, id: key })),
            },
        [draft],
    );

    if (loadError) {
        return (
            <div className="flex h-64 flex-col items-center justify-center gap-4 text-center">
                <p className="text-muted-foreground">{loadError}</p>
                <Button variant="outline" onClick={() => void load()}>
                    Tentar novamente
                </Button>
            </div>
        );
    }

    if (!draft || !previewConfig) {
        return (
            <div className="flex h-64 items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                Carregando configurações...
            </div>
        );
    }

    const update = (changes: Partial<Draft>) => setDraft((current) => current && { ...current, ...changes });
    const updateBanners = (change: (banners: BannerDraft[]) => BannerDraft[]) =>
        setDraft((current) => current && { ...current, banners: change(current.banners) });

    const moveBanner = (index: number, delta: -1 | 1) =>
        updateBanners((banners) => {
            const next = [...banners];
            [next[index], next[index + delta]] = [next[index + delta], next[index]];
            return next;
        });

    const handleSave = async () => {
        setSaving(true);
        try {
            reset(await saveCompanyConfigAction(companyId, toPayload(draft)));
            toast.success("Configurações da loja salvas!");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Não foi possível salvar.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="grid items-start gap-6 xl:grid-cols-2">
            <div className="min-w-0 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Tema</CardTitle>
                        <CardDescription>O visual da loja. Os produtos e os contatos continuam os mesmos.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ThemePicker value={draft.theme} onChange={(theme) => update({ theme })} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Logo</CardTitle>
                        <CardDescription>Aparece no topo da loja. Prefira uma imagem com fundo transparente.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-center gap-4">
                        {draft.logo_url && (
                            <div className="flex items-center gap-2">
                                <img
                                    src={resolveMediaUrl(draft.logo_url)}
                                    alt="Logo da empresa"
                                    className="h-16 max-w-[200px] rounded-md border bg-white object-contain p-2"
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => update({ logo_url: null })}
                                    aria-label="Remover logo"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                        <UploadButton
                            companyId={companyId}
                            label={draft.logo_url ? "Trocar logo" : "Enviar logo"}
                            accept="image/*"
                            onUploaded={({ url, contentType }) => {
                                if (contentType.startsWith("video")) toast.error("A logo precisa ser uma imagem.");
                                else update({ logo_url: url });
                            }}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Banners</CardTitle>
                        <CardDescription>
                            Imagens ou vídeos do topo da página inicial, nesta ordem. Sem banner, a loja usa o visual padrão do tema.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {draft.banners.length > 0 && (
                            <ol className="space-y-4">
                                {draft.banners.map((banner, index) => (
                                    <BannerItem
                                        key={banner.key}
                                        banner={banner}
                                        position={index}
                                        total={draft.banners.length}
                                        onChange={(changes) =>
                                            updateBanners((banners) =>
                                                banners.map((other) =>
                                                    other.key === banner.key ? { ...other, ...changes } : other,
                                                ),
                                            )
                                        }
                                        onMove={(delta) => moveBanner(index, delta)}
                                        onRemove={() =>
                                            updateBanners((banners) => banners.filter(({ key }) => key !== banner.key))
                                        }
                                    />
                                ))}
                            </ol>
                        )}
                        <UploadButton
                            companyId={companyId}
                            label="Adicionar banner"
                            disabled={draft.banners.length >= MAX_BANNERS}
                            onUploaded={({ url, contentType }) =>
                                updateBanners((banners) => [
                                    ...banners,
                                    {
                                        key: url,
                                        type: contentType.startsWith("video") ? "video" : "image",
                                        platform: "all",
                                        url,
                                        title: null,
                                        description: null,
                                        link: null,
                                        active: true,
                                    },
                                ])
                            }
                        />
                    </CardContent>
                </Card>

                <div className="sticky bottom-0 z-10 flex items-center gap-4 border-t bg-white/95 py-4 backdrop-blur-sm">
                    <Button onClick={() => void handleSave()} disabled={!changed || saving}>
                        {saving ? "Salvando..." : "Salvar loja"}
                    </Button>
                    <p className="text-sm text-muted-foreground" aria-live="polite">
                        {changed ? "Há alterações não salvas." : "Tudo salvo."}
                    </p>
                </div>
            </div>

            <div className="min-w-0 xl:sticky xl:top-20">
                <StorePreview companyId={companyId} config={previewConfig} />
            </div>
        </div>
    );
}
