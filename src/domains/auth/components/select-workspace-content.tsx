import { useEffect, useState } from "react";
import { Building2, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { myWorkspacesAction, selectWorkspaceAction } from "@/domains/auth/action/auth-action";
import type { IWorkspace } from "@/domains/auth/services/auth";
import { useBaseContext } from "@/shared/contexts/base-context";

const DASHBOARD_PATH = "/dashboard";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super admin",
  admin: "Administrador",
  seller: "Vendedor",
};

function initials(name: string | null) {
  return (name ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default function SelectWorkspaceContent() {
  const { profile, isLoadingProfile, refreshProfile, logout } = useBaseContext();
  const userId = profile?.user?.id;
  const [workspaces, setWorkspaces] = useState<IWorkspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<IWorkspace | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function selectWorkspace(workspace: IWorkspace) {
    if (!userId) return;
    setSubmitting(true);
    const res = await selectWorkspaceAction(userId, workspace.companyId);
    if (!res.ok) {
      toast.error(res.message || "Não foi possível selecionar a empresa.");
      setSubmitting(false);
      return;
    }
    await refreshProfile();
    window.location.replace(DASHBOARD_PATH);
  }

  // Lista os workspaces do usuário para ele escolher.
  useEffect(() => {
    if (!userId) return;
    void myWorkspacesAction(userId)
      .then((res) => setWorkspaces(res.ok && res.data ? res.data : []))
      .finally(() => setLoading(false));
  }, [userId]);

  if (isLoadingProfile || (loading && userId)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-label="Carregando" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b px-6 py-6">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Bem-vindo de volta
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              Olá, {profile?.user?.name?.split(" ")[0] ?? "tudo bem"}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Selecione a empresa em que você vai trabalhar agora.
            </p>
          </div>

          <div className="flex flex-col gap-2 px-4 py-4">
            {workspaces.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhuma empresa encontrada para o seu usuário.
              </p>
            ) : (
              workspaces.map((ws) => {
                const isSelected = selected?.companyId === ws.companyId;
                return (
                  <button
                    key={ws.companyId}
                    type="button"
                    onClick={() => setSelected(ws)}
                    className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:bg-muted/50"
                    }`}
                  >
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${
                        isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      }`}
                    >
                      {initials(ws.name) || <Building2 className="size-4" aria-hidden />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {ws.name ?? `Empresa #${ws.companyId}`}
                      </span>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{ws.email ?? ""}</p>
                    </div>
                    {ws.role && (
                      <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                        {ROLE_LABELS[ws.role] ?? ws.role}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <div className="px-4 pb-4">
            <Button
              type="button"
              className="w-full"
              disabled={!selected || submitting}
              onClick={() => selected && void selectWorkspace(selected)}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden /> Entrando...
                </>
              ) : selected ? (
                `Entrar em ${selected.name ?? "empresa"}`
              ) : (
                "Selecione uma empresa"
              )}
            </Button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between px-1">
          <span className="truncate text-xs text-muted-foreground">{profile?.user?.email ?? ""}</span>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <LogOut className="size-3.5" aria-hidden />
            Sair
          </button>
        </div>
      </div>
    </main>
  );
}
