import axios from "axios";

/** Chave do slug da empresa no localStorage. */
export const COMPANY_SLUG_KEY = "company_slug";

/** Dados públicos da empresa dona do site (GET /api/companies/public/...). */
export interface PublicCompany {
    id: number;
    name: string | null;
    slug: string;
    url: string | null;
    email: string | null;
    phone: string | null;
    language: string | null;
    platform_settings: {
        address: string | null;
        contact_phone: string | null;
        contact_email: string | null;
        facebook_pixel_id: string | null;
        google_tag_id: string | null;
        logo_attachement: { media_url: string } | null;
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

/** Origem do site sem protocolo nem caminho: "https://loja.com/x" -> "loja.com". */
export const currentHost = () => window.location.host.toLowerCase();

export const getStoredCompanySlug = () => window.localStorage.getItem(COMPANY_SLUG_KEY);

const storeCompanySlug = (slug: string) => window.localStorage.setItem(COMPANY_SLUG_KEY, slug);

/** Slug da empresa dona da URL atual, ou null se nenhuma empresa usa essa URL. */
async function fetchSlugByUrl(host: string): Promise<string | null> {
    try {
        const res = await http.get<PublicCompanyResponse>("/api/companies/public/by-url", {
            params: { url: host },
        });
        return res.data.data.slug;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
    }
}

/** Dados da empresa sempre buscados pelo slug. */
export async function fetchCompanyBySlug(slug: string): Promise<PublicCompany | null> {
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

/**
 * Descobre a empresa do site:
 *  1. busca pela URL atual (só a origem) e salva o slug no localStorage;
 *  2. busca os dados da empresa por esse slug.
 * Se nenhuma empresa usa a URL (ex.: front local sem URL cadastrada), usa o
 * slug salvo antes ou VITE_COMPANY_SLUG; sem nenhum, devolve null e a vitrine
 * cai no VITE_COMPANY_ID.
 */
async function resolve(): Promise<PublicCompany | null> {
    let slug: string | null = null;
    try {
        slug = await fetchSlugByUrl(currentHost());
    } catch {
        // API fora do ar: tenta o slug salvo.
    }
    if (slug) storeCompanySlug(slug);

    slug ??= getStoredCompanySlug() ?? (import.meta.env.VITE_COMPANY_SLUG as string | undefined) ?? null;
    if (!slug) return null;

    const company = await fetchCompanyBySlug(slug).catch(() => null);
    if (company) storeCompanySlug(company.slug);
    return company;
}

let pending: Promise<PublicCompany | null> | null = null;

/**
 * Empresa do site, resolvida uma vez por carregamento da página e
 * compartilhada pelo contexto e pelo cliente da API. `force` busca de novo.
 */
export function resolvePublicCompany(force = false): Promise<PublicCompany | null> {
    if (!pending || force) pending = resolve();
    return pending;
}
