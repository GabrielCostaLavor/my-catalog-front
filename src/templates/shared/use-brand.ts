import { useEffect } from "react";
import { usePlatformInfo } from "@/hooks/usePlatformInfo";
import { buildWhatsappUrl } from "@/lib/utils";

/** Nome, logo e contatos da empresa. Também põe o nome dela no título da aba. */
export function useBrand() {
  const { info } = usePlatformInfo();
  const name = info?.name || "Loja";

  useEffect(() => {
    if (info?.name) document.title = info.name;
  }, [info?.name]);

  return {
    name,
    logoUrl: info?.logoUrl ?? null,
    phone: info?.contactPhone ?? null,
    email: info?.contactEmail ?? null,
    address: info?.address ?? null,
    /** null enquanto a empresa não tem telefone nas configurações. */
    whatsappUrl: (message: string) => buildWhatsappUrl(info?.contactPhone ?? "", message),
  };
}
