import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Building2, User, X, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { createCompanyAction } from "../action/action";
import { formatPhone } from "@/shared/utils/phone";
import { formatCnpj, unformatDocument, validateCnpj } from "@/shared/utils/document";

// ── Types ──────────────────────────────────────────────────────────────────

interface NewCompanyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated: () => void;
}

interface IForm {
    ownerName: string;
    name: string;
    phone: string;
    email: string;
    url: string;
    ownerEmail: string;
    ownerPassword: string;
    document: string;
}

type FormKey = keyof IForm;
type Errors = Partial<Record<FormKey, string>>;

// ── Validation ────────────────────────────────────────────────────────────

const digits = (v: string) => v.replace(/\D/g, "");

const isValidUrl = (v: string) => {
    try {
        const u = new URL(v);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch {
        return false;
    }
};

const nameField = (label: string) =>
    z.string().superRefine((v, ctx) => {
        const t = v.trim();
        if (!t) ctx.addIssue({ code: "custom", message: `${label} obrigatório` });
        else if (t.length < 2) ctx.addIssue({ code: "custom", message: "Mínimo 2 caracteres" });
    });

const emailField = (label = "E-mail") =>
    z.string().superRefine((v, ctx) => {
        const t = v.trim();
        if (!t) ctx.addIssue({ code: "custom", message: `${label} obrigatório` });
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) ctx.addIssue({ code: "custom", message: `${label} inválido` });
    });

const formSchema = z.object({
    name: nameField("Nome"),
    document: z.string().superRefine((v, ctx) => {
        if (!v) return;
        const d = digits(v);
        if (d.length !== 14 || !validateCnpj(d)) ctx.addIssue({ code: "custom", message: "CNPJ inválido" });
    }),
    email: emailField("E-mail da empresa"),
    phone: z.string().superRefine((v, ctx) => {
        const d = digits(v);
        if (!d) ctx.addIssue({ code: "custom", message: "Telefone obrigatório" });
        else if (d.length < 10) ctx.addIssue({ code: "custom", message: "Telefone incompleto" });
    }),
    url: z.string().superRefine((v, ctx) => {
        if (v.trim() && !isValidUrl(v.trim())) ctx.addIssue({ code: "custom", message: "URL inválida. Use https://..." });
    }),
    ownerName: nameField("Nome"),
    ownerEmail: emailField(),
    ownerPassword: z.string().superRefine((v, ctx) => {
        if (!v) ctx.addIssue({ code: "custom", message: "Senha obrigatória" });
        else if (v.length < 6) ctx.addIssue({ code: "custom", message: "Mínimo 6 caracteres" });
    }),
});

function validate(f: IForm): Errors {
    const result = formSchema.safeParse(f);
    if (result.success) return {};
    return Object.fromEntries(
        result.error.issues.map((i) => [i.path[0], i.message])
    ) as Errors;
}

// ── Field helpers ─────────────────────────────────────────────────────────

const defaultForm = (): IForm => ({
    ownerName: "", name: "", phone: "", email: "", url: "",
    ownerEmail: "", ownerPassword: "", document: "",
});

interface FieldProps {
    label: string;
    error?: string | undefined;
    valid?: boolean | undefined;
    children: React.ReactNode;
}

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
        {error && (
            <p className="text-[11px] text-red-500 font-medium flex items-center gap-1">
                {error}
            </p>
        )}
    </div>
);

// ── Component ─────────────────────────────────────────────────────────────

export const NewCompanyModal = ({ isOpen, onClose, onCreated }: NewCompanyModalProps) => {
    const [form, setForm] = useState<IForm>(defaultForm());
    const [touched, setTouched] = useState<Partial<Record<FormKey, boolean>>>({});
    const [submitting, setSubmitting] = useState(false);

    const errors = useMemo(() => validate(form), [form]);
    const isValid = Object.keys(errors).length === 0;

    useEffect(() => {
        if (isOpen) { setForm(defaultForm()); setTouched({}); }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", onKey);
        return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
    }, [isOpen, onClose]);

    const set = <K extends FormKey>(key: K, value: IForm[K]) =>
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
        const allTouched = Object.fromEntries(
            (Object.keys(form) as FormKey[]).map((k) => [k, true])
        ) as Record<FormKey, boolean>;
        setTouched(allTouched);
        if (!isValid) return;

        setSubmitting(true);
        try {
            await createCompanyAction({
                name: form.name,
                document: form.document ? unformatDocument(form.document) : undefined,
                phone: form.phone,
                email: form.email,
                url: form.url.trim(),
                ownerName: form.ownerName,
                ownerEmail: form.ownerEmail,
                ownerPassword: form.ownerPassword,
            });
            toast.success("Empresa criada com sucesso!");
            onCreated();
            onClose();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao criar empresa.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen || typeof window === "undefined") return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/25 backdrop-blur-sm" onClick={onClose} />

            <div role="dialog" aria-modal="true" aria-label="Nova Empresa" className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">

                {/* Header */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 px-7 py-5 shrink-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                                <Building2 className="w-[18px] h-[18px] text-white" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-white leading-tight">Nova Empresa</h2>
                                <p className="text-white/40 text-xs mt-0.5">Preencha os dados para cadastrar</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-colors">
                            <X className="w-4 h-4 text-white/70" />
                        </button>
                    </div>
                </div>

                {/* Form */}
                <div className="overflow-y-auto flex-1">
                    <form id="new-company-form" onSubmit={handleSubmit} noValidate className="p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                            {/* ── Coluna esquerda: Dados da Empresa ── */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                    <div className="w-5 h-5 rounded-md bg-emerald-50 flex items-center justify-center">
                                        <Building2 className="w-3 h-3 text-emerald-600" />
                                    </div>
                                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Dados da Empresa</span>
                                </div>

                                <Field label="Nome da Empresa" error={touched.name ? errors.name : undefined} valid={touched.name && !errors.name}>
                                    <input
                                        type="text" placeholder="Ex: Loja Silva Ltda"
                                        value={form.name}
                                        onChange={(e) => set("name", e.target.value)}
                                        onBlur={() => touch("name")}
                                        className={iCls("name")}
                                    />
                                </Field>

                                <Field label="CNPJ (opcional)" error={touched.document ? errors.document : undefined} valid={touched.document && !errors.document && !!form.document}>
                                    <input
                                        type="text" inputMode="numeric" placeholder="00.000.000/0000-00" maxLength={18}
                                        value={form.document}
                                        onChange={(e) => set("document", formatCnpj(e.target.value))}
                                        onBlur={() => touch("document")}
                                        className={iCls("document")}
                                    />
                                </Field>

                                <Field label="E-mail da Empresa" error={touched.email ? errors.email : undefined} valid={touched.email && !errors.email}>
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
                                <Field label="Site / URL (opcional)" error={touched.url ? errors.url : undefined} valid={touched.url && !errors.url && !!form.url}>
                                    <input
                                        type="url" placeholder="https://www.empresa.com.br"
                                        value={form.url}
                                        onChange={(e) => set("url", e.target.value)}
                                        onBlur={() => touch("url")}
                                        className={iCls("url")}
                                    />
                                </Field>
                            </div>

                            {/* ── Coluna direita: Administrador ── */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                                    <div className="w-5 h-5 rounded-md bg-blue-50 flex items-center justify-center">
                                        <User className="w-3 h-3 text-blue-600" />
                                    </div>
                                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Administrador da Empresa</span>
                                </div>

                                <Field label="Nome completo" error={touched.ownerName ? errors.ownerName : undefined} valid={touched.ownerName && !errors.ownerName}>
                                    <input
                                        type="text" placeholder="Ex: Ricardo Silva"
                                        value={form.ownerName}
                                        onChange={(e) => set("ownerName", e.target.value)}
                                        onBlur={() => touch("ownerName")}
                                        className={iCls("ownerName")}
                                    />
                                </Field>

                                <Field label="E-mail" error={touched.ownerEmail ? errors.ownerEmail : undefined} valid={touched.ownerEmail && !errors.ownerEmail}>
                                    <input
                                        type="email" placeholder="admin@empresa.com"
                                        value={form.ownerEmail}
                                        onChange={(e) => set("ownerEmail", e.target.value)}
                                        onBlur={() => touch("ownerEmail")}
                                        className={iCls("ownerEmail")}
                                    />
                                </Field>

                                <Field label="Senha de acesso" error={touched.ownerPassword ? errors.ownerPassword : undefined} valid={touched.ownerPassword && !errors.ownerPassword}>
                                    <input
                                        type="password" placeholder="Mínimo 6 caracteres"
                                        value={form.ownerPassword}
                                        onChange={(e) => set("ownerPassword", e.target.value)}
                                        onBlur={() => touch("ownerPassword")}
                                        className={iCls("ownerPassword")}
                                    />
                                </Field>
                            </div>

                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 shrink-0 flex gap-3">
                    <button type="button" onClick={onClose}
                        className="flex-1 h-11 bg-white border border-gray-200 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors">
                        Cancelar
                    </button>
                    <button
                        type="submit" form="new-company-form" disabled={submitting || !isValid}
                        className="flex-[2] h-11 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Cadastrando...</> : "Cadastrar Empresa"}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};
