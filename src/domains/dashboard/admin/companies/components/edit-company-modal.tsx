import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Building2, X, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { updateCompanyAction } from "../action/action";
import type { ICompany, IUpdateCompanyPayload } from "../types";
import { formatPhone } from "@/shared/utils/phone";

// ── Types ──────────────────────────────────────────────────────────────────

interface EditCompanyModalProps {
    isOpen: boolean;
    company: ICompany | null;
    onClose: () => void;
    onUpdated: () => void;
}

interface IForm {
    name: string;
    email: string;
    phone: string;
    url: string;
    slug: string;
}

type FormKey = keyof IForm;
type Errors = Partial<Record<FormKey, string>>;

// ── Validation ─────────────────────────────────────────────────────────────

const isValidUrl = (v: string) => {
    try {
        const u = new URL(v);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch {
        return false;
    }
};

const formSchema = z.object({
    name: z.string().superRefine((v, ctx) => {
        const t = v.trim();
        if (!t) ctx.addIssue({ code: "custom", message: "Nome obrigatório" });
        else if (t.length < 2) ctx.addIssue({ code: "custom", message: "Mínimo 2 caracteres" });
    }),
    email: z.string().superRefine((v, ctx) => {
        if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
            ctx.addIssue({ code: "custom", message: "E-mail inválido" });
    }),
    phone: z.string().superRefine((v, ctx) => {
        const d = v.replace(/\D/g, "");
        if (d.length > 0 && d.length < 10)
            ctx.addIssue({ code: "custom", message: "Telefone incompleto" });
    }),
    url: z.string().superRefine((v, ctx) => {
        if (v.trim() && !isValidUrl(v.trim())) ctx.addIssue({ code: "custom", message: "URL inválida. Use https://..." });
    }),
    slug: z.string().trim().min(1, "Informe o slug").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use letras minúsculas, números e hífens"),
});

function validate(f: IForm): Errors {
    const result = formSchema.safeParse(f);
    if (result.success) return {};
    return Object.fromEntries(
        result.error.issues.map((i) => [i.path[0], i.message])
    ) as Errors;
}

// ── Field component ────────────────────────────────────────────────────────

interface FieldProps { label: string; error?: string | undefined; valid?: boolean | undefined; children: React.ReactNode; }

const Field = ({ label, error, valid, children }: FieldProps) => (
    <div className="flex flex-col gap-1">
        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{label}</label>
        <div className="relative">
            {children}
            {valid && !error && (
                <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500 pointer-events-none" />
            )}
            {error && (
                <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400 pointer-events-none" />
            )}
        </div>
        {error && <p className="text-[11px] text-red-500 font-medium">{error}</p>}
    </div>
);

// ── Component ──────────────────────────────────────────────────────────────

export const EditCompanyModal = ({ isOpen, company, onClose, onUpdated }: EditCompanyModalProps) => {
    const [form, setForm] = useState<IForm>({ name: "", email: "", phone: "", url: "", slug: "" });
    const [touched, setTouched] = useState<Partial<Record<FormKey, boolean>>>({});
    const [loading, setLoading] = useState(false);

    const errors = useMemo(() => validate(form), [form]);
    const isValid = Object.keys(errors).length === 0;

    useEffect(() => {
        if (company) {
            setForm({ name: company.name ?? "", phone: company.phone ?? "", email: company.email ?? "", url: company.url ?? "", slug: company.slug ?? "" });
            setTouched({});
        }
    }, [company]);

    useEffect(() => {
        if (!isOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", onKey);
        return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
    }, [isOpen, onClose]);

    const set = <K extends FormKey>(key: K, value: string) =>
        setForm((f) => ({ ...f, [key]: value }));

    const touch = (key: FormKey) =>
        setTouched((t) => ({ ...t, [key]: true }));

    const iCls = (key: FormKey) => {
        const base = "w-full h-11 border rounded-xl px-3.5 pr-10 text-sm font-medium placeholder:text-gray-400 focus:outline-none transition-all";
        if (!touched[key]) return `${base} bg-gray-50 border-gray-200 text-gray-900 focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300`;
        if (errors[key]) return `${base} bg-red-50 border-red-300 text-red-900 ring-2 ring-red-100 focus:ring-red-200`;
        return `${base} bg-emerald-50/40 border-emerald-300 text-gray-900 ring-2 ring-emerald-50 focus:ring-emerald-100`;
    };

    const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!company) return;
        const allTouched = Object.fromEntries(
            (Object.keys(form) as FormKey[]).map((k) => [k, true])
        ) as Record<FormKey, boolean>;
        setTouched(allTouched);
        if (!isValid) return;

        setLoading(true);
        try {
            const payload: IUpdateCompanyPayload = { name: form.name, email: form.email || undefined, phone: form.phone || undefined, url: form.url.trim(), slug: form.slug.trim() };
            await updateCompanyAction(company.id, payload);
            toast.success("Empresa atualizada com sucesso!");
            onUpdated();
            onClose();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao atualizar empresa.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !company || typeof window === "undefined") return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/25 backdrop-blur-sm" onClick={onClose} />

            <div role="dialog" aria-modal="true" aria-label="Editar Empresa" className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col">

                {/* Header */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 px-6 py-5 shrink-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                                <Building2 className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-white leading-tight">Editar Empresa</h2>
                                <p className="text-white/40 text-xs mt-0.5 truncate max-w-[12rem]">{company.name}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-colors">
                            <X className="w-4 h-4 text-white/70" />
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form id="edit-company-form" onSubmit={handleSubmit} noValidate className="p-6 space-y-4">

                    <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                        <div className="w-5 h-5 rounded-md bg-emerald-50 flex items-center justify-center">
                            <Building2 className="w-3 h-3 text-emerald-600" />
                        </div>
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Dados da Empresa</span>
                    </div>

                    <Field label="Nome da Empresa" error={touched.name ? errors.name : undefined} valid={touched.name && !errors.name}>
                        <input
                            required type="text" placeholder="Nome da empresa"
                            value={form.name}
                            onChange={(e) => set("name", e.target.value)}
                            onBlur={() => touch("name")}
                            className={iCls("name")}
                        />
                    </Field>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field label="E-mail" error={touched.email ? errors.email : undefined} valid={touched.email && !errors.email}>
                            <input
                                type="email" placeholder="contato@empresa.com"
                                value={form.email}
                                onChange={(e) => set("email", e.target.value)}
                                onBlur={() => touch("email")}
                                className={iCls("email")}
                            />
                        </Field>

                        <Field label="Telefone" error={touched.phone ? errors.phone : undefined} valid={touched.phone && !errors.phone}>
                            <input
                                type="tel" inputMode="numeric" maxLength={15} placeholder="(00) 00000-0000"
                                value={form.phone}
                                onChange={(e) => set("phone", formatPhone(e.target.value))}
                                onBlur={() => touch("phone")}
                                className={iCls("phone")}
                            />
                        </Field>
                    </div>

                    <Field label="Site / URL (opcional)" error={touched.url ? errors.url : undefined} valid={touched.url && !errors.url && !!form.url}>
                        <input
                            type="url" placeholder="https://www.empresa.com.br"
                            value={form.url}
                            onChange={(e) => set("url", e.target.value)}
                            onBlur={() => touch("url")}
                            className={iCls("url")}
                        />
                    </Field>

                    <Field label="Slug (identificador público)" error={touched.slug ? errors.slug : undefined} valid={touched.slug && !errors.slug && !!form.slug}>
                        <input
                            type="text" placeholder="minha-loja"
                            value={form.slug}
                            onChange={(e) => set("slug", e.target.value.toLowerCase())}
                            onBlur={() => touch("slug")}
                            className={iCls("slug")}
                        />
                    </Field>
                </form>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 shrink-0 flex gap-3">
                    <button type="button" onClick={onClose}
                        className="flex-1 h-11 bg-white border border-gray-200 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors">
                        Cancelar
                    </button>
                    <button
                        type="submit" form="edit-company-form" disabled={loading || !isValid}
                        className="flex-[2] h-11 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Salvando...</> : "Salvar Alterações"}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};
