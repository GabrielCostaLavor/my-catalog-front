import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { useBaseContext } from "../contexts/base-context";
import { MODULE_REGISTRY, PERMISSIONS, type ModuleDefinition, type Permission, type Role } from "./permissions";
import rolesData from "./roles.json";

interface UserACL {
  id: number;
  role: Role;
  profiles: string[];
  permissions: Permission[];
  companyId: number;
  super: boolean;
}

export interface ACLContextValue {
  userAcl: UserACL;
  hasPermission: (permission: Permission) => boolean;
  hasRole: (role: string) => boolean;
  allowedModules: ModuleDefinition[];
  isReady: boolean;
}

const ACLContext = createContext<ACLContextValue | null>(null);

interface ACLProviderProps {
  children: ReactNode;
}

function isValidRole(role?: string): role is Role {
  return Boolean(role && role in rolesData.roles);
}

function isValidPermission(permission: string): permission is Permission {
  return Object.values(PERMISSIONS).includes(permission as Permission);
}

function buildFallbackAcl(): UserACL {
  return {
    id: 0,
    role: "seller",
    profiles: [],
    companyId: 0,
    permissions: [],
    super: false,
  };
}

export function ACLProvider({ children }: ACLProviderProps) {
  const { profile } = useBaseContext();

  const userAcl = useMemo(() => {
    if (!profile || !isValidRole(profile.role)) {
      return buildFallbackAcl();
    }

    return {
      id: profile.user.id,
      role: profile.role,
      profiles: profile.profiles ?? [],
      companyId: profile.companyId ?? 0,
      permissions: profile.permissions.filter(isValidPermission),
      super: profile.super ?? false,
    };
  }, [profile]);

  const permissionSet = useMemo(
    () => new Set<string>(userAcl.permissions),
    [userAcl.permissions]
  );

  const hasPermission = useCallback(
    (permission: Permission) => permissionSet.has(permission),
    [permissionSet]
  );

  const hasRole = useCallback(
    (role: string) => userAcl.role === role || userAcl.profiles.includes(role),
    [userAcl.role, userAcl.profiles]
  );

  const allowedModules = useMemo(
    () =>
      MODULE_REGISTRY.filter((mod) => {
        if (mod.superOnly) return userAcl.super;
        if (mod.hideFromSuper && userAcl.super) return false;
        return mod.permission === null || permissionSet.has(mod.permission);
      }),
    [permissionSet, userAcl.super]
  );

  const value = useMemo(
    () => ({ userAcl, hasPermission, hasRole, allowedModules, isReady: Boolean(profile) }),
    [allowedModules, hasPermission, hasRole, profile, userAcl]
  );

  return <ACLContext.Provider value={value}>{children}</ACLContext.Provider>;
}

export function useACL() {
  const ctx = useContext(ACLContext);
  if (!ctx) {
    throw new Error("useACL must be used within an ACLProvider");
  }
  return ctx;
}
