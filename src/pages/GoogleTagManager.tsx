import { useEffect, useState } from "react";
import { CheckCircle2, Info, Radar, Rocket } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  getGtmId,
  initGoogleTagManager,
  isGtmLoaded,
  pushDataLayerEvent,
} from "@/lib/gtm";

const GoogleTagManager = () => {
  const gtmId = getGtmId();
  const [status, setStatus] = useState<"idle" | "ready" | "missing">("idle");
  const [lastEvent, setLastEvent] = useState<string | null>(null);

  useEffect(() => {
    if (!gtmId) {
      setStatus("missing");
      return;
    }
    if (isGtmLoaded()) {
      setStatus("ready");
    }
  }, [gtmId]);

  const handleInit = () => {
    const result = initGoogleTagManager();
    if (result.ok) {
      setStatus("ready");
      pushDataLayerEvent("gtm_manual_init", { source: "google-tag-manager-route" });
      setLastEvent("gtm_manual_init");
    } else {
      setStatus("missing");
    }
  };

  const handleTestEvent = () => {
    const eventName = "gtm_test_event";
    pushDataLayerEvent(eventName, { source: "google-tag-manager-route", sentAt: Date.now() });
    setLastEvent(eventName);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="container mx-auto px-4 pt-28 pb-16 flex-1 space-y-10">
        <section className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background">
            <CardHeader className="space-y-2">
              <Badge variant="outline" className="w-fit gap-2">
                <Radar className="h-4 w-4" />
                Google Tag Manager
              </Badge>
              <CardTitle className="text-3xl">Ative o acompanhamento em segundos</CardTitle>
              <p className="text-muted-foreground">
                Esta rota carrega o snippet do Google Tag Manager usando a variável
                <code className="mx-1 rounded bg-muted px-2 py-0.5 text-sm">VITE_GTM_ID</code>.
                Use o botão abaixo para inicializar e envie um evento de teste para validar.
              </p>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={handleInit} disabled={!gtmId}>
                <Rocket className="mr-2 h-5 w-5" />
                Ativar Tag Manager
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleTestEvent}
                disabled={status !== "ready"}
              >
                <CheckCircle2 className="mr-2 h-5 w-5" />
                Enviar evento de teste
              </Button>
              <Badge
                variant={status === "ready" ? "default" : "secondary"}
                className="gap-2"
              >
                Status: {status === "ready" ? "pronto" : status === "missing" ? "id ausente" : "aguardando"}
              </Badge>
              <Badge variant="outline">
                Container: {gtmId ? gtmId : "defina VITE_GTM_ID"}
              </Badge>
              {lastEvent && (
                <Badge variant="default" className="bg-emerald-600">
                  Último evento: {lastEvent}
                </Badge>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Checklist rápido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Configure o ID</p>
                  <p>Adicione o container no arquivo <code>.env</code> como VITE_GTM_ID=GTM-XXXXXXX.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Clique em “Ativar”</p>
                  <p>Carregamos o script oficial e o iframe de noscript para o Tag Manager.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Valide o evento</p>
                  <p>Envie o evento de teste e veja em tempo real no DebugView do GTM.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>O que está incluído</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Carregamos o snippet padrão do GTM no <code>head</code> e o fallback em <code>noscript</code>.</p>
              <Separator />
              <p>Utilize <code>pushDataLayerEvent</code> para enviar eventos personalizados a partir de qualquer componente.</p>
              <Separator />
              <p>Status e container são exibidos aqui para facilitar a checagem rápida.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dicas de uso</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-primary mt-0.5" />
                <p>Garanta que a variável de ambiente exista em todos os ambientes (dev, homolog, prod).</p>
              </div>
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-primary mt-0.5" />
                <p>Use o modo de pré-visualização do GTM para confirmar que os eventos entram no dataLayer.</p>
              </div>
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-primary mt-0.5" />
                <p>Para disparos automáticos em todas as páginas, o GTM é inicializado na raiz do app.</p>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default GoogleTagManager;
