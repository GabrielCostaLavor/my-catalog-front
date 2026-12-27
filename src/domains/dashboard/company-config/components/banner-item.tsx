import { useId } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { resolveMediaUrl } from "@/lib/utils";
import type { BannerPlatform, BannerType, ICompanyBannerPayload } from "../types";

/** `key` só identifica o banner na tela: os novos ainda não têm id. */
export interface BannerDraft extends ICompanyBannerPayload {
    key: string;
}

const PLATFORMS: { value: BannerPlatform; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "desktop", label: "Desktop" },
    { value: "mobile", label: "Mobile" },
];

const TYPES: { value: BannerType; label: string }[] = [
    { value: "image", label: "Imagem" },
    { value: "video", label: "Vídeo" },
];

interface Props {
    banner: BannerDraft;
    position: number;
    total: number;
    onChange: (changes: Partial<BannerDraft>) => void;
    onMove: (delta: -1 | 1) => void;
    onRemove: () => void;
}

export function BannerItem({ banner, position, total, onChange, onMove, onRemove }: Props) {
    const id = useId();
    const mediaUrl = resolveMediaUrl(banner.url);
    const name = `banner ${position + 1}`;

    return (
        <li className="space-y-4 rounded-lg border p-4" data-testid="banner-item">
            <div className="flex items-center gap-4">
                <div className="h-16 w-28 shrink-0 overflow-hidden rounded-md border bg-muted">
                    {banner.type === "video" ? (
                        <video src={mediaUrl} className="h-full w-full object-cover" muted playsInline />
                    ) : (
                        <img src={mediaUrl} alt="" className="h-full w-full object-cover" />
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <Switch
                        id={`${id}-active`}
                        checked={banner.active}
                        onCheckedChange={(active) => onChange({ active })}
                    />
                    <Label htmlFor={`${id}-active`}>Ativo</Label>
                </div>
                <div className="ml-auto flex">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={position === 0}
                        onClick={() => onMove(-1)}
                        aria-label={`Subir ${name}`}
                    >
                        <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={position === total - 1}
                        onClick={() => onMove(1)}
                        aria-label={`Descer ${name}`}
                    >
                        <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={onRemove}
                        aria-label={`Remover ${name}`}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor={`${id}-platform`}>Aparece em</Label>
                    <Select
                        value={banner.platform}
                        onValueChange={(platform) => onChange({ platform: platform as BannerPlatform })}
                    >
                        <SelectTrigger id={`${id}-platform`}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {PLATFORMS.map(({ value, label }) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor={`${id}-type`}>Tipo</Label>
                    <Select value={banner.type} onValueChange={(type) => onChange({ type: type as BannerType })}>
                        <SelectTrigger id={`${id}-type`}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {TYPES.map(({ value, label }) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor={`${id}-title`}>Título</Label>
                    <Input
                        id={`${id}-title`}
                        maxLength={255}
                        placeholder="Opcional"
                        value={banner.title ?? ""}
                        onChange={(event) => onChange({ title: event.target.value })}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor={`${id}-link`}>Link do botão</Label>
                    <Input
                        id={`${id}-link`}
                        placeholder="/produtos ou https://..."
                        value={banner.link ?? ""}
                        onChange={(event) => onChange({ link: event.target.value })}
                    />
                </div>
                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor={`${id}-description`}>Descrição</Label>
                    <Textarea
                        id={`${id}-description`}
                        rows={2}
                        maxLength={1000}
                        placeholder="Opcional"
                        value={banner.description ?? ""}
                        onChange={(event) => onChange({ description: event.target.value })}
                    />
                </div>
            </div>
        </li>
    );
}
