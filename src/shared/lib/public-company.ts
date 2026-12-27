import axios from "axios";

/**
 * Empresa deste front, definida no build (VITE_COMPANY_SLUG). Com ela, o site é
 * a loja da empresa e só os membros dela entram no painel. Vazia, o site é o da
 * plataforma: landing page, painel de todas as empresas e /admin.
 */
export const FIXED_COMPANY_SLUG =
    (import.meta.env.VITE_COMPANY_SLUG as string | undefined)?.trim().toLowerCase() || null;

/** Dados públicos da empresa dona do site (GET /api/companies/public/...). */
export interface PublicCompany {
    id: number;
    name: string | null;
    slug: string;
    url: string | null;
    email: string | null;
    phone: string | null;
    language: string | null;
    /** Visual da vitrine: nome de um template de `src/templates`. */
    theme: string;
    logo_url: string | null;
    platform_settings: {
        address: string | null;
        contact_phone: string | null;
        contact_email: string | null;
        facebook_pixel_id: string | null;
        google_tag_id: string | null;
    } | null;
}

interface PublicCompanyResponse {
    status: number;
    message: string;
    data: PublicCompany;
}

// Cliente próprio, sem os interceptors de lib/api: o interceptor da vitrine
// espera esta resolução, então usar o mesmo cliente travaria a requisição.
const http = axios.create({ baseURL: import.meta.env.VITE_API_BASE as string | undefined });

/** null se a empresa não existe ou está inativa; erro se a API não responde. */
async function fetchCompanyBySlug(slug: string): Promise<PublicCompany | null> {
    try {
        const res = await http.get<PublicCompanyResponse>(
            `/api/companies/public/slug/${encodeURIComponent(slug)}`,
        );
        return res.data.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
    }
}

const CONFIG_KEY = FIXED_COMPANY_SLUG && `company_config:${FIXED_COMPANY_SLUG}`;
/** Depois disso a config salva é apagada e a loja espera a API de novo. */
const CONFIG_MAX_AGE_MS = 60 * 60 * 1000;

/**
 * Config da empresa (tema, logo e contatos) salva no localStorage pelo último
 * acesso, para a loja abrir direto no visual certo.
 */
export function getSavedCompany(): PublicCompany | null {
    if (!CONFIG_KEY) return null;
    try {
        const { company, savedAt } = JSON.parse(window.localStorage.getItem(CONFIG_KEY) ?? "{}");
        const age = Date.now() - savedAt;
        // Idade negativa: o relógio do aparelho foi atrasado.
        const fresh = age >= 0 && age < CONFIG_MAX_AGE_MS;
        if (fresh && typeof company?.id === "number" && typeof company?.theme === "string") return company;
        window.localStorage.removeItem(CONFIG_KEY);
    } catch {
        // Config ilegível: a próxima resposta da API grava por cima.
    }
    return null;
}

function saveCompany(company: PublicCompany | null) {
    if (!CONFIG_KEY) return;
    try {
        if (company) window.localStorage.setItem(CONFIG_KEY, JSON.stringify({ company, savedAt: Date.now() }));
        else window.localStorage.removeItem(CONFIG_KEY);
    } catch {
        // Sem espaço ou bloqueado: a loja só perde o atalho.
    }
}

let pending: Promise<PublicCompany | null> | null = null;

/**
 * Empresa do site, compartilhada pelo contexto e pelo cliente da API: a salva
 * no localStorage ou, no primeiro acesso, a da API.
 */
export function resolvePublicCompany(): Promise<PublicCompany | null> {
    if (!pending) {
        const saved = getSavedCompany();
        if (!saved) return refreshPublicCompany();
        pending = Promise.resolve(saved);
    }
    return pending;
}

/** Busca na API e atualiza a config salva. Se falhar, a salva continua valendo. */
export function refreshPublicCompany(): Promise<PublicCompany | null> {
    if (!FIXED_COMPANY_SLUG) return Promise.resolve(null);
    const saved = getSavedCompany();
    const previous = pending ?? (saved && Promise.resolve(saved));
    const request = fetchCompanyBySlug(FIXED_COMPANY_SLUG).then((company) => {
        saveCompany(company);
        pending = Promise.resolve(company);
        return company;
    });
    pending = previous ?? request;
    return request;
}
