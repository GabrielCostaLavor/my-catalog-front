/**
 * Conversa entre a tela de configurações e a pré-visualização da loja, que roda
 * num iframe deste mesmo site (ver src/pages/store/Preview.tsx).
 */
export const STORE_PREVIEW_PATH = "/store-preview";

export interface PreviewConfig {
    theme: string;
    logo_url: string | null;
    banners: {
        id: string;
        type: string;
        platform: string;
        url: string;
        title: string | null;
        description: string | null;
        link: string | null;
    }[];
}

/** A pré-visualização avisa que abriu; a tela responde com a config. */
export const PREVIEW_READY = "store-preview:ready";
export const PREVIEW_CONFIG = "store-preview:config";

export const isStorePreview = () => window.location.pathname === STORE_PREVIEW_PATH;

/** Empresa da pré-visualização (?companyId=), usada pelo cliente da API. */
export const getPreviewCompanyId = () =>
    isStorePreview() ? new URLSearchParams(window.location.search).get("companyId") : null;
