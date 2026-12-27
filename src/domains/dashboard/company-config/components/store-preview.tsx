import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PREVIEW_CONFIG, PREVIEW_READY, STORE_PREVIEW_PATH, type PreviewConfig } from "@/shared/lib/store-preview";

/** Tamanho da tela simulada. A prévia é reduzida para caber no painel. */
const DEVICES = {
    desktop: { label: "Desktop", icon: Monitor, width: 1280, height: 800 },
    mobile: { label: "Mobile", icon: Smartphone, width: 390, height: 780 },
};
type Device = keyof typeof DEVICES;

interface Props {
    companyId: number;
    config: PreviewConfig;
}

/** A loja de verdade num iframe, com a config da tela antes mesmo de salvar. */
export function StorePreview({ companyId, config }: Props) {
    const [device, setDevice] = useState<Device>("desktop");
    const [availableWidth, setAvailableWidth] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<HTMLIFrameElement>(null);
    const configRef = useRef(config);

    const send = useCallback(() => {
        frameRef.current?.contentWindow?.postMessage(
            { type: PREVIEW_CONFIG, config: configRef.current },
            window.location.origin,
        );
    }, []);

    useEffect(() => {
        configRef.current = config;
        send();
    }, [config, send]);

    useEffect(() => {
        const onMessage = (event: MessageEvent) => {
            if (event.source === frameRef.current?.contentWindow && event.data?.type === PREVIEW_READY) send();
        };
        window.addEventListener("message", onMessage);
        return () => window.removeEventListener("message", onMessage);
    }, [send]);

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const observer = new ResizeObserver(([entry]) => setAvailableWidth(entry.contentRect.width));
        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    const { width, height } = DEVICES[device];
    const scale = Math.min(1, availableWidth / width);

    return (
        <section aria-label="Pré-visualização da loja" className="space-y-3">
            <div className="flex items-center justify-between gap-4">
                <h2 className="font-semibold">Pré-visualização</h2>
                <div className="flex gap-1 rounded-md border p-1">
                    {(Object.keys(DEVICES) as Device[]).map((option) => {
                        const { label, icon: Icon } = DEVICES[option];
                        return (
                            <Button
                                key={option}
                                type="button"
                                size="sm"
                                variant={option === device ? "default" : "ghost"}
                                aria-pressed={option === device}
                                onClick={() => setDevice(option)}
                            >
                                <Icon className="mr-2 h-4 w-4" aria-hidden />
                                {label}
                            </Button>
                        );
                    })}
                </div>
            </div>

            <div ref={containerRef}>
                <div
                    className="mx-auto overflow-hidden rounded-lg border bg-white shadow-sm"
                    style={{ width: width * scale, height: height * scale }}
                >
                    <iframe
                        ref={frameRef}
                        title="Pré-visualização da loja"
                        src={`${STORE_PREVIEW_PATH}?companyId=${companyId}`}
                        // Sem pop-ups nem troca de página a partir da prévia.
                        sandbox="allow-scripts allow-same-origin"
                        className="origin-top-left border-0"
                        style={{ width, height, transform: `scale(${scale})` }}
                    />
                </div>
            </div>
            <p className="text-xs text-muted-foreground">
                Mostra a página inicial com os produtos reais e as alterações que você ainda não salvou.
            </p>
        </section>
    );
}
