import { useBaseContext } from "@/shared/contexts/base-context";

/** Empresa (workspace) selecionada pelo usuário logado, ou null enquanto o perfil carrega. */
export function useCurrentCompanyId(): number | null {
  const { profile } = useBaseContext();
  return profile?.companyId ?? null;
}
