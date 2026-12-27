import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, CalendarDays, Globe, LibraryBig, Loader2, Mail, Palette, Phone, User } from "lucide-react";
import { toast } from "sonner";
import { getCompanyAction } from "../action/action";
import type { ICompany } from "../types";
import { EditCompanyModal } from "./edit-company-modal";

interface Props {
    companyId: number;
}

const formatDate = (d: string | null) => {
    if (!d) return "—";
    try {
        return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
        return "—";
    }
};

const CompanyDetailsContent = ({ companyId }: Props) => {
    const navigate = useNavigate();
    const [company, setCompany] = useState<ICompany | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditOpen, setIsEditOpen] = useState(false);

    const fetchCompany = async () => {
        setLoading(true);
        try {
            const res = await getCompanyAction(companyId);
            setCompany(res.data ?? null);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao carregar empresa.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchCompany();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [companyId]);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center gap-2 text-gray-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                Carregando...
            </div>
        );
    }

    if (!company) {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
                <Building2 className="w-10 h-10 text-gray-300" />
                <p className="text-gray-500 font-medium">Empresa não encontrada.</p>
                <button
                    onClick={() => navigate("/admin/dashboard/companies")}
                    className="text-sm font-semibold text-gray-700 hover:underline"
                >
                    Voltar para a lista
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 max-w-3xl">
            <button
                onClick={() => navigate("/admin/dashboard/companies")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 w-fit"
            >
                <ArrowLeft className="w-4 h-4" />
                Empresas
            </button>

            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">{company.name ?? "—"}</h1>
                        <p className="text-xs text-gray-400 mt-1">
                            ID #{company.id} · slug <span className="font-mono text-gray-600" data-testid="company-slug">{company.slug}</span>
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => navigate(`/admin/dashboard/catalog?companyId=${company.id}`)}
                            className="inline-flex h-10 items-center gap-2 px-4 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl font-semibold text-sm transition-colors"
                        >
                            <LibraryBig className="w-4 h-4" />
                            Ver catálogo
                        </button>
                        <button
                            onClick={() => navigate(`/admin/dashboard/companies/${company.id}/settings`)}
                            className="inline-flex h-10 items-center gap-2 px-4 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl font-semibold text-sm transition-colors"
                        >
                            <Palette className="w-4 h-4" />
                            Configurar loja
                        </button>
                        <button
                            onClick={() => setIsEditOpen(true)}
                            className="h-10 px-4 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-semibold text-sm transition-colors"
                        >
                            Editar
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail className="w-4 h-4 text-gray-400" />
                        {company.email ?? "—"}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {company.phone ?? "—"}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 min-w-0">
                        <Globe className="w-4 h-4 text-gray-400 shrink-0" />
                        {company.url ? (
                            <a href={company.url} target="_blank" rel="noopener noreferrer" className="truncate text-blue-600 hover:underline">
                                {company.url}
                            </a>
                        ) : (
                            "Sem URL"
                        )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CalendarDays className="w-4 h-4 text-gray-400" />
                        Criada em {formatDate(company.createdAt)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Building2 className="w-4 h-4 text-gray-400" />
                        {company.document ?? "Sem documento"}
                    </div>
                </div>

                {company.user && (
                    <div className="pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Responsável</span>
                        </div>
                        <p className="text-sm text-gray-700">{company.user.name} · {company.user.email}</p>
                    </div>
                )}

                {company.plan && (
                    <div className="pt-4 border-t border-gray-100">
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Plano</span>
                        <p className="text-sm text-gray-700 mt-1">{company.plan.name ?? "—"}</p>
                    </div>
                )}
            </div>

            <EditCompanyModal
                isOpen={isEditOpen}
                company={company}
                onClose={() => setIsEditOpen(false)}
                onUpdated={() => void fetchCompany()}
            />
        </div>
    );
};

export default CompanyDetailsContent;
