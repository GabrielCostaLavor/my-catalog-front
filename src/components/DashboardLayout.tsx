import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { ArrowLeftRight, Building2 } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { myWorkspacesAction } from "@/domains/auth/action/auth-action";
import type { IWorkspace } from "@/domains/auth/services/auth";
import { ACLProvider } from "@/shared/acl";
import { FIXED_COMPANY_SLUG } from "@/shared/lib/public-company";
import { BaseContextProvider, useBaseContext } from "@/shared/contexts/base-context";
import { AppSidebar } from "./AppSidebar";

/**
 * Painel da empresa (/dashboard). Mesmo papel do CompanyLayout do primedomo:
 * a sessão vem do BaseContextProvider (sem token vai para /login e sem empresa
 * selecionada vai para /select-workspace) e o menu é filtrado pelo ACL.
 */
export function DashboardLayout() {
  return (
    <BaseContextProvider>
      <ACLProvider>
        <CompanyShell />
      </ACLProvider>
    </BaseContextProvider>
  );
}

function CompanyShell() {
  const { profile, isLoadingProfile, logout } = useBaseContext();
  const [workspaces, setWorkspaces] = useState<IWorkspace[]>([]);
  const userId = profile?.user?.id;
  const companyId = profile?.companyId;

  useEffect(() => {
    // No site de uma loja não há troca de empresa.
    if (!userId || FIXED_COMPANY_SLUG) return;
    void myWorkspacesAction(userId).then((res) => {
      if (res.ok && res.data) setWorkspaces(res.data);
    });
  }, [userId]);

  if (!isLoadingProfile && !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-muted-foreground">
          Não foi possível carregar seu acesso a esta empresa.
        </p>
        <div className="flex gap-2">
          {!FIXED_COMPANY_SLUG && (
            <Button variant="outline" asChild>
              <Link to="/select-workspace">Trocar empresa</Link>
            </Button>
          )}
          <Button onClick={() => void logout()}>Sair</Button>
        </div>
      </div>
    );
  }

  // Sem empresa selecionada o provider já redireciona para /select-workspace.
  if (isLoadingProfile || !companyId) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-3">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  const companyName =
    profile?.companyName ??
    workspaces.find((w) => w.companyId === companyId)?.name ??
    `Empresa #${companyId}`;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-white">
        <AppSidebar companyName={companyName} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-gray-100 bg-white/90 px-4 backdrop-blur-sm lg:px-6">
            <SidebarTrigger className="text-gray-500 hover:text-gray-900" />
            <div className="flex min-w-0 items-center gap-2">
              <Building2 className="h-5 w-5 shrink-0 text-blue-500" aria-hidden />
              <h1 className="truncate text-lg font-semibold text-gray-900" data-testid="company-name">
                {companyName}
              </h1>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden text-sm text-gray-500 md:block">
                {profile?.user?.name ?? "Usuário"}
              </span>
              {workspaces.length > 1 && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/select-workspace">
                    <ArrowLeftRight className="mr-1 h-4 w-4" aria-hidden />
                    Trocar empresa
                  </Link>
                </Button>
              )}
            </div>
          </header>
          <main className="flex-1 bg-white p-4 lg:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
