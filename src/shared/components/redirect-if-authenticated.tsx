import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getAccessToken } from "@/shared/lib";

/**
 * Envolve telas de login: se já existe `auth_token` salvo, manda direto para o
 * dashboard em vez de mostrar o formulário.
 */
export function RedirectIfAuthenticated({
  children,
  to = "/dashboard",
}: {
  children: ReactNode;
  to?: string;
}) {
  const [estado, setEstado] = useState<"verificando" | "logado" | "anonimo">("verificando");

  useEffect(() => {
    let ativo = true;
    void getAccessToken().then((token) => {
      if (ativo) setEstado(token ? "logado" : "anonimo");
    });
    return () => {
      ativo = false;
    };
  }, []);

  if (estado === "verificando") return null;
  if (estado === "logado") return <Navigate to={to} replace />;
  return <>{children}</>;
}
