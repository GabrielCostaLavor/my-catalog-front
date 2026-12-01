import { LayoutDashboard, BarChart3, Users, Settings, Tag, Package, Box, Layers, ListChecks, User, FormInput, NotepadTextDashed } from "lucide-react";
import { NavLink } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const items = [
  { title: "Análises", url: "/dashboard/", icon: BarChart3 },
  // { title: "Users", url: "/dashboard/users", icon: Users },
  { title: "Categories", url: "/dashboard/categories", icon: Layers },
  { title: "Products", url: "/dashboard/products", icon: Package },
  { title: "Models", url: "/dashboard/models", icon: Box },
  { title: "Brands", url: "/dashboard/brands", icon: Layers },
  { title: "Tags", url: "/dashboard/tags", icon: Tag },
  { title: "Characteristics", url: "/dashboard/characteristics", icon: ListChecks },
  { title: "Vendas", url: "/dashboard/sales", icon: BarChart3 },
  { title: "Clientes", url: "/dashboard/clients", icon: User },
  { title: "Solicitações de orçamento", url: "/dashboard/clients/requests", icon: NotepadTextDashed },
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
];

export function AppSidebar() {
  const { open } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Dashboard
          </SidebarGroupLabel>
          <SidebarGroupContent className="mt-4">
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <NavLink
                      to={item.url}
                      end
                      className={({ isActive }) =>
                        isActive
                          ? "bg-accent/10 text-accent font-medium"
                          : "hover:bg-muted"
                      }
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
