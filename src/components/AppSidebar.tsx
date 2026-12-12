import { Store } from "lucide-react";
import { PanelSidebar, type PanelNavGroup } from "@/components/PanelSidebar";
import { useACL } from "@/shared/acl";
import { MODULE_GROUPS } from "@/shared/acl/permissions";
import { useBaseContext } from "@/shared/contexts/base-context";

interface AppSidebarProps {
  companyName: string;
}

/** Itens vêm do MODULE_REGISTRY, filtrados pelas permissões do papel do usuário. */
export function AppSidebar({ companyName }: AppSidebarProps) {
  const { allowedModules } = useACL();
  const { profile, logout } = useBaseContext();
  const visible = allowedModules.filter((item) => !item.hidden);

  const groups: PanelNavGroup[] = MODULE_GROUPS.map((title) => ({
    title,
    items: visible
      .filter((item) => item.group === title)
      .map((item) => ({
        label: item.label,
        href: item.href,
        icon: item.icon,
        matchPath: item.matchPath,
      })),
  }));

  return (
    <PanelSidebar
      brandIcon={Store}
      brandTitle={companyName}
      brandSubtitle="Painel da empresa"
      groups={groups}
      userName={profile?.user?.name}
      onLogout={() => void logout()}
    />
  );
}
