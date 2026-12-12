import {
  BarChart3,
  Box,
  Building2,
  Layers,
  ListChecks,
  NotepadTextDashed,
  Package,
  Settings,
  Tag,
  User,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/** Mesmas chaves do enum EPermissionsTypes do backend. */
export const PERMISSIONS = {
  DEFAULT: "default_module",
  COMPANY: "company_module",
  USERS: "users_module",
  PRODUCTS: "products_module",
  CLIENTS: "clients_module",
  SALES: "sales_module",
  SETTINGS: "settings_module",
  ANALYTICS: "analytics_module",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export type Role = "super_admin" | "admin" | "seller";

/** Grupos do menu lateral, na ordem em que aparecem. */
export const MODULE_GROUPS = ["Principal", "Catálogo", "Comercial", "Gestão", "Plataforma"] as const;
export type ModuleGroup = (typeof MODULE_GROUPS)[number];

export interface ModuleDefinition {
  permission: Permission | null;
  label: string;
  group: ModuleGroup;
  superLabel?: string;
  href: string;
  icon: LucideIcon;
  matchPath?: (pathname: string) => boolean;
  superOnly?: boolean;
  hidden?: boolean;
  hideFromSuper?: boolean;
}

/**
 * Registry central de módulos do painel da empresa.
 * - `permission: null` = sempre visível
 * - Ordem do array = ordem no sidebar
 */
export const MODULE_REGISTRY: ModuleDefinition[] = [
  {
    permission: PERMISSIONS.ANALYTICS,
    label: "Análises",
    group: "Principal",
    href: "/dashboard",
    icon: BarChart3,
    matchPath: (p) => p === "/dashboard" || p === "/dashboard/" || p.startsWith("/dashboard/analytics"),
  },
  {
    permission: PERMISSIONS.PRODUCTS,
    label: "Categories",
    group: "Catálogo",
    href: "/dashboard/categories",
    icon: Layers,
    matchPath: (p) => p.startsWith("/dashboard/categories"),
  },
  {
    permission: PERMISSIONS.PRODUCTS,
    label: "Products",
    group: "Catálogo",
    href: "/dashboard/products",
    icon: Package,
    matchPath: (p) => p.startsWith("/dashboard/products"),
  },
  {
    permission: PERMISSIONS.PRODUCTS,
    label: "Models",
    group: "Catálogo",
    href: "/dashboard/models",
    icon: Box,
    matchPath: (p) => p.startsWith("/dashboard/models"),
  },
  {
    permission: PERMISSIONS.PRODUCTS,
    label: "Brands",
    group: "Catálogo",
    href: "/dashboard/brands",
    icon: Layers,
    matchPath: (p) => p.startsWith("/dashboard/brands"),
  },
  {
    permission: PERMISSIONS.PRODUCTS,
    label: "Tags",
    group: "Catálogo",
    href: "/dashboard/tags",
    icon: Tag,
    matchPath: (p) => p.startsWith("/dashboard/tags"),
  },
  {
    permission: PERMISSIONS.PRODUCTS,
    label: "Characteristics",
    group: "Catálogo",
    href: "/dashboard/characteristics",
    icon: ListChecks,
    matchPath: (p) => p.startsWith("/dashboard/characteristics"),
  },
  {
    permission: PERMISSIONS.SALES,
    label: "Vendas",
    group: "Comercial",
    href: "/dashboard/sales",
    icon: BarChart3,
    matchPath: (p) => p.startsWith("/dashboard/sales"),
  },
  {
    permission: PERMISSIONS.CLIENTS,
    label: "Clientes",
    group: "Comercial",
    href: "/dashboard/clients",
    icon: User,
    matchPath: (p) => p === "/dashboard/clients",
  },
  {
    permission: PERMISSIONS.CLIENTS,
    label: "Solicitações de orçamento",
    group: "Comercial",
    href: "/dashboard/clients/requests",
    icon: NotepadTextDashed,
    matchPath: (p) => p.startsWith("/dashboard/clients/requests"),
  },
  {
    permission: PERMISSIONS.USERS,
    label: "Usuários",
    group: "Gestão",
    href: "/dashboard/users",
    icon: Users,
    matchPath: (p) => p.startsWith("/dashboard/users"),
  },
  {
    permission: PERMISSIONS.SETTINGS,
    label: "Settings",
    group: "Gestão",
    href: "/dashboard/settings",
    icon: Settings,
    matchPath: (p) => p.startsWith("/dashboard/settings"),
  },
  {
    permission: null,
    superOnly: true,
    label: "Empresas",
    group: "Plataforma",
    href: "/admin/dashboard/companies",
    icon: Building2,
    matchPath: (p) => p.startsWith("/admin/dashboard/companies"),
  },
];
