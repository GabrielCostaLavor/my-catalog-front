import { NavLink, useLocation } from "react-router-dom";
import { LogOut } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export interface PanelNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Diz se o item está ativo. Sem ela, compara o caminho exato. */
  matchPath?: ((pathname: string) => boolean) | undefined;
}

export interface PanelNavGroup {
  title: string;
  items: PanelNavItem[];
}

interface PanelSidebarProps {
  brandIcon: LucideIcon;
  brandTitle: string;
  brandSubtitle: string;
  groups: PanelNavGroup[];
  userName?: string | null | undefined;
  onLogout: () => void;
}

const itemClass =
  "h-10 gap-3 rounded-lg px-3 text-sidebar-foreground transition-all duration-200 " +
  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground " +
  "data-[active=true]:border-l-2 data-[active=true]:border-sidebar-primary " +
  "data-[active=true]:bg-sidebar-primary/10 data-[active=true]:font-medium data-[active=true]:text-sidebar-primary " +
  "[&>svg]:size-5";

/**
 * Aside azul-marinho dos painéis (/admin e /dashboard): marca no topo, grupos
 * de navegação com rótulo e a saída no rodapé. Recolhe para só ícones.
 */
export function PanelSidebar({
  brandIcon: BrandIcon,
  brandTitle,
  brandSubtitle,
  groups,
  userName,
  onLogout,
}: PanelSidebarProps) {
  const { pathname } = useLocation();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const isActive = (item: PanelNavItem) =>
    item.matchPath ? item.matchPath(pathname) : pathname === item.href;

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border p-4 group-data-[collapsible=icon]:p-2">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-gradient shadow-sidebar-glow group-data-[collapsible=icon]:size-8">
            <BrandIcon className="size-5 text-white group-data-[collapsible=icon]:size-4" aria-hidden />
          </div>
          {!collapsed && (
            <div className="min-w-0 animate-in fade-in">
              <p className="truncate font-bold text-sidebar-accent-foreground">{brandTitle}</p>
              <p className="truncate text-xs text-sidebar-foreground">{brandSubtitle}</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        {groups
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <SidebarGroup key={group.title}>
              <SidebarGroupLabel className="mb-1 px-3 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/60">
                {group.title}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive(item)}
                        tooltip={item.label}
                        className={itemClass}
                      >
                        <NavLink to={item.href} end>
                          <item.icon aria-hidden />
                          <span>{item.label}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4 group-data-[collapsible=icon]:p-2">
        {userName && !collapsed && (
          <p className="truncate px-3 text-xs text-sidebar-foreground/80" data-testid="sidebar-user">
            {userName}
          </p>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={onLogout}
              tooltip="Sair"
              className="h-10 gap-3 rounded-lg px-3 text-sidebar-foreground transition-all duration-200 hover:bg-destructive/10 hover:text-red-400 [&>svg]:size-5"
            >
              <LogOut aria-hidden />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
