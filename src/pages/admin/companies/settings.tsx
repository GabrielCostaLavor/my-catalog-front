import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getCompanyAction } from "@/domains/dashboard/admin/companies/action/action";
import { CompanyConfigContent } from "@/domains/dashboard/company-config/components/company-config-content";

export default function AdminCompanySettings() {
  const companyId = Number(useParams().companyId);
  const [companyName, setCompanyName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setCompanyName(null);
    getCompanyAction(companyId)
      .then((response) => {
        if (active) setCompanyName(response.data?.name ?? null);
      })
      // O erro de empresa inexistente já aparece no conteúdo.
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [companyId]);

  return (
    <div className="space-y-6">
      <Link
        to={`/admin/dashboard/companies/${companyId}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Detalhes da empresa
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações da loja</h1>
        <p className="min-h-6 text-gray-500">{companyName}</p>
      </div>
      <CompanyConfigContent companyId={companyId} />
    </div>
  );
}
