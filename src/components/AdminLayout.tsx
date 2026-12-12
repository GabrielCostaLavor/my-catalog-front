import { Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  Building2,
  LayoutDashboard,
  Layers,
  LibraryBig,
  ListChecks,
  Package,
  Shapes,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PanelSidebar, type PanelNavGroup } from "@/components/PanelSidebar";
import { authLogoutAction, authMeAction } from "@/domains/auth/action/auth-action";
import { getAccessToken, removeAccessToken } from "@/shared/lib";

type GuardStatus = "checking" | "authorized" | "unauthorized";

const CATALOG = "/admin/dashboard/catalog";

/**
 * Menu do admin. Nos cadastros do catálogo o link leva junto a empresa
 * filtrada (`?companyId=`), para comparar a mesma empresa entre as listas.
 */
function adminGroups(companyQuery: string): PanelNavGroup[] {
  const catalog = (resource: string, label: string, icon: PanelNavGroup["items"][number]["icon"]) => ({
    label,
    href: `${CATALOG}/${resource}${companyQuery}`,
    icon,
    matchPath: (p: string) => p.startsWith(`${CATALOG}/${resource}`),
  });
  return [
    {
      title: "Plataforma",
      items: [
        {
          label: "Empresas",
          href: "/admin/dashboard/companies",
          icon: Building2,
          matchPath: (p) => p.startsWith("/admin/dashboard/companies"),
        },
      ],
    },
    {
      title: "Catálogo",
      items: [
        {
          label: "Visão geral",
          href: `${CATALOG}${companyQuery}`,
          icon: LibraryBig,
          matchPath: (p) => p === CATALOG || p === `${CATALOG}/`,
        },
        catalog("products", "Produtos", Package),
        catalog("categories", "Categorias", Layers),
        catalog("brands", "Marcas", Shapes),
        catalog("models", "Modelos", Box),
        catalog("tags", "Tags", Tag),
        catalog("characteristics", "Características", ListChecks),
      ],
    },
    {
      title: "Atalhos",
      items: [{ label: "Painel da empresa", href: "/select-workspace", icon: LayoutDashboard }],
    },
  ];
}

const PAGE_TITLES: Array<[string, string]> = [
  ["/admin/dashboard/companies", "Empresas"],
  [`${CATALOG}/products`, "Catálogo · Produtos"],
  [`${CATALOG}/categories`, "Catálogo · Categorias"],
  [`${CATALOG}/brands`, "Catálogo · Marcas"],
  [`${CATALOG}/models`, "Catálogo · Modelos"],
  [`${CATALOG}/tags`, "Catálogo · Tags"],
  [`${CATALOG}/characteristics`, "Catálogo · Características"],
  [CATALOG, "Catálogo"],
];

/** Layout do painel da plataforma (/admin). Só super admins passam. */
export function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<GuardStatus>("checking");
  const [adminName, setAdminName] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function verificar() {
      const token = await getAccessToken();
      if (!token) {
        if (ativo) setStatus("unauthorized");
        return;
      }
      const resposta = await authMeAction();
      if (!ativo) return;
      if (resposta.ok && resposta.data?.super) {
        setAdminName(resposta.data.user.name);
        setStatus("authorized");
      } else {
        setStatus("unauthorized");
      }
    }

    void verificar();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (status === "unauthorized") {
      navigate("/login-admin", { replace: true });
    }
  }, [status, navigate]);

  const sair = async () => {
    await authLogoutAction();
    await removeAccessToken();
    navigate("/login-admin", { replace: true });
  };

  if (status !== "authorized") {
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

  const companyId = pathname.startsWith(CATALOG) ? searchParams.get("companyId") : null;
  const groups = adminGroups(companyId ? `?companyId=${companyId}` : "");
  const title = PAGE_TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? "Admin";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-white">
        <PanelSidebar
          brandIcon={ShieldCheck}
          brandTitle="Admin"
          brandSubtitle="Painel da plataforma"
          groups={groups}
          userName={adminName ?? "Administrador"}
          onLogout={() => void sair()}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-gray-100 bg-white/90 px-4 backdrop-blur-sm lg:px-6">
            <SidebarTrigger className="text-gray-500 hover:text-gray-900" />
            <p className="truncate text-lg font-semibold text-gray-900">{title}</p>
            <span className="ml-auto hidden text-sm text-gray-500 md:block">{adminName ?? "Administrador"}</span>
          </header>
          <main className="flex-1 bg-white p-4 lg:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
