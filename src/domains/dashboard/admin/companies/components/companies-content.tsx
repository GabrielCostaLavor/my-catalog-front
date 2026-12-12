import {
    Building2, Edit, Phone, Plus,
    Search, Trash2, Mail, CalendarDays,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { EditCompanyModal } from "./edit-company-modal";
import { NewCompanyModal } from "./new-company-modal";
import type { ICompany } from "../types";
import { companiesService } from "../services/companies";

// ── Helpers ────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<string, { label: string; dot: string; badge: string }> = {
    active:   { label: "Ativa",   dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    inactive: { label: "Inativa", dot: "bg-gray-400",    badge: "bg-gray-100 text-gray-500 border-gray-200" },
};

const AVATAR_GRADIENTS = [
    "from-emerald-400 to-teal-500",
    "from-blue-400 to-indigo-500",
    "from-violet-400 to-purple-500",
    "from-orange-400 to-amber-500",
    "from-pink-400 to-rose-500",
    "from-cyan-400 to-sky-500",
];

const getGradient = (name: string | null) => {
    const sum = (name ?? "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
};

const initials = (name: string | null) =>
    (name ?? "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

const formatDate = (d: string | null) => {
    if (!d) return "—";
    try { return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }); }
    catch { return "—"; }
};

const StatusBadge = ({ status }: { status: boolean | null }) => {
    const cfg = status ? STATUS_CONFIG["active"] : STATUS_CONFIG["inactive"];
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wide ${cfg!.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg!.dot}`} />
            {cfg!.label}
        </span>
    );
};

// ── Delete modal ──────────────────────────────────────────────────────────

interface DeleteModalProps { company: ICompany; onConfirm: () => void; onClose: () => void; }

const DeleteModal = ({ company, onConfirm, onClose }: DeleteModalProps) => {
    if (typeof window === "undefined") return null;
    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
            <div role="dialog" aria-modal="true" aria-label="Excluir empresa" className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-red-400 to-rose-500" />
                <div className="p-7">
                    <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mb-5">
                        <Trash2 className="w-6 h-6 text-red-500" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 mb-1">Excluir empresa?</h2>
                    <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                        <span className="font-semibold text-gray-800">{company.name}</span> será removida permanentemente junto com todos os seus dados.
                    </p>
                    <div className="flex gap-3">
                        <button onClick={onClose} className="flex-1 h-11 bg-gray-50 border border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-100 transition-colors">
                            Cancelar
                        </button>
                        <button onClick={onConfirm} className="flex-1 h-11 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors">
                            Excluir
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

// ── Main component ─────────────────────────────────────────────────────────

const CompaniesContent = () => {
    const navigate = useNavigate();
    const [companies, setCompanies] = useState<ICompany[]>([]);
    const [count, setCount] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [loading, setLoading] = useState(true);
    const [isNewOpen, setIsNewOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<ICompany | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ICompany | null>(null);
    const [, setDeleting] = useState(false);

    const fetchCompanies = useCallback(async (searchParam: string, pageNumber: number) => {
        setLoading(true);
        try {
            const res = await companiesService.listCompanies(searchParam || undefined, String(pageNumber));
            if (res?.data) {
                setCompanies(res.data.companies);
                setCount(res.data.count);
                setHasMore(res.data.hasMore);
            }
        } catch { /* silent */ } finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchCompanies(search, page); }, [search, page, fetchCompanies]);

    const handleSearch = () => { setPage(1); setSearch(searchInput); };
    const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Enter") handleSearch(); };

    const goToDetails = (companyId: number) => {
        navigate(`/admin/dashboard/companies/${companyId}`);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            const res = await companiesService.deleteCompany(deleteTarget.id);
            if (res.status === 200 || res.status === 201) {
                toast.success("Empresa removida com sucesso!");
                setDeleteTarget(null);
                fetchCompanies(search, page);
            } else {
                toast.error(res.message || "Erro ao remover empresa.");
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Erro ao remover empresa.");
        } finally { setDeleting(false); }
    };

    const activeCount = companies.filter((c) => c.status === true).length;
    const totalPages = Math.max(1, Math.ceil(count / 20));

    return (
        <div className="h-full flex flex-col gap-6">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Empresas</h1>
                    <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-sm text-gray-400">{count} empresa{count !== 1 ? "s" : ""} cadastrada{count !== 1 ? "s" : ""}</span>
                        {activeCount > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                {activeCount} ativa{activeCount !== 1 ? "s" : ""}
                            </span>
                        )}
                    </div>
                </div>
                <button
                    onClick={() => setIsNewOpen(true)}
                    className="inline-flex items-center gap-2 h-11 px-5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-semibold text-sm transition-colors shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    Nova Empresa
                </button>
            </div>

            {/* ── Search ── */}
            <div className="flex gap-3 max-w-lg">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Buscar empresa por nome..."
                        className="w-full h-10 bg-white border border-gray-200 rounded-xl pl-10 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all shadow-sm"
                    />
                </div>
                <button
                    onClick={handleSearch}
                    className="h-10 px-4 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl font-semibold text-sm text-gray-700 transition-colors shadow-sm"
                >
                    Buscar
                </button>
            </div>

            {/* ── Mobile cards ── */}
            <div className="flex flex-col gap-3 sm:hidden">
                {loading ? (
                    <div className="text-center py-12 text-gray-400 text-sm">Carregando...</div>
                ) : companies.length === 0 ? (
                    <div className="text-center py-16">
                        <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">Nenhuma empresa encontrada.</p>
                    </div>
                ) : companies.map((company) => (
                    <div
                        key={company.id}
                        className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 cursor-pointer hover:border-gray-200 transition-colors"
                        onClick={() => goToDetails(company.id)}
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getGradient(company.name)} flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm`}>
                                {initials(company.name)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-bold text-gray-900 truncate text-sm">{company.name}</p>
                                <p className="text-xs text-gray-400 truncate">{company.email ?? "—"}</p>
                            </div>
                            <StatusBadge status={company.status} />
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                            <span className="text-xs text-gray-400">{company.phone ?? "Sem telefone"}</span>
                            <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => setEditTarget(company)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors" title="Editar">
                                    <Edit className="w-4 h-4" />
                                </button>
                                <button onClick={() => setDeleteTarget(company)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Excluir">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Desktop table ── */}
            <div className="hidden sm:flex flex-1 flex-col bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto flex-1">
                    {loading ? (
                        <div className="flex items-center justify-center h-52">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
                                <p className="text-sm text-gray-400">Carregando...</p>
                            </div>
                        </div>
                    ) : companies.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-52 gap-3">
                            <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center">
                                <Building2 className="w-7 h-7 text-gray-300" />
                            </div>
                            <div className="text-center">
                                <p className="text-gray-700 font-semibold text-sm">Nenhuma empresa encontrada</p>
                                <p className="text-gray-400 text-xs mt-0.5">Crie a primeira empresa clicando em &quot;Nova Empresa&quot;.</p>
                            </div>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse min-w-[720px]">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/60">
                                    <th className="px-5 py-3.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Empresa</th>
                                    <th className="px-5 py-3.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Contato</th>
                                    <th className="px-5 py-3.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="px-5 py-3.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Criado em</th>
                                    <th className="px-5 py-3.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {companies.map((company) => (
                                    <tr
                                        key={company.id}
                                        className="hover:bg-gray-50/70 transition-colors cursor-pointer group"
                                        onClick={() => goToDetails(company.id)}
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getGradient(company.name)} flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm`}>
                                                    {initials(company.name)}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 text-sm leading-tight">{company.name ?? "—"}</p>
                                                    <p className="text-xs text-gray-400 mt-0.5">ID #{company.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex flex-col gap-1">
                                                {company.email && (
                                                    <span className="flex items-center gap-1.5 text-xs text-gray-500">
                                                        <Mail className="w-3 h-3 text-gray-400 shrink-0" />
                                                        {company.email}
                                                    </span>
                                                )}
                                                {company.phone && (
                                                    <span className="flex items-center gap-1.5 text-xs text-gray-500">
                                                        <Phone className="w-3 h-3 text-gray-400 shrink-0" />
                                                        {company.phone}
                                                    </span>
                                                )}
                                                {!company.email && !company.phone && <span className="text-xs text-gray-300">—</span>}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={company.status} />
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="flex items-center gap-1.5 text-xs text-gray-500">
                                                <CalendarDays className="w-3 h-3 text-gray-400 shrink-0" />
                                                {formatDate(company.createdAt)}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-center gap-1">
                                                <button
                                                    onClick={() => setEditTarget(company)}
                                                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(company)}
                                                    className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Excluir"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Pagination */}
                <div className="border-t border-gray-100 px-5 py-3.5 flex items-center justify-between gap-4 bg-gray-50/40">
                    <span className="text-xs text-gray-400 font-medium">
                        {companies.length} de {count} empresa{count !== 1 ? "s" : ""} · Pág. {page}/{totalPages}
                    </span>
                    <div className="flex gap-2">
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((p) => p - 1)}
                            className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            Anterior
                        </button>
                        <button
                            disabled={!hasMore}
                            onClick={() => setPage((p) => p + 1)}
                            className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            Próximo
                        </button>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <NewCompanyModal
                isOpen={isNewOpen}
                onClose={() => setIsNewOpen(false)}
                onCreated={() => fetchCompanies(search, page)}
            />
            <EditCompanyModal
                isOpen={!!editTarget}
                company={editTarget}
                onClose={() => setEditTarget(null)}
                onUpdated={() => fetchCompanies(search, page)}
            />
            {deleteTarget && (
                <DeleteModal
                    company={deleteTarget}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={handleDelete}
                />
            )}
        </div>
    );
};

export default CompaniesContent;
