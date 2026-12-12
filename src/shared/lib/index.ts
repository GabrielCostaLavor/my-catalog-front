/**
 * Portado de clyvo-app/app/shared/lib/index.tsx.
 * Original usava cookies() do Next.js (server action). Adaptado para localStorage
 * pois o primedomo-main é uma SPA client-side (Vite + TanStack Router).
 */
const ACCESS_TOKEN_KEY = "auth_token";

const saveTokenAuth = async (token: string) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

const getAccessToken = async (): Promise<string | undefined> => {
    if (typeof window === "undefined") return undefined;
    return window.localStorage.getItem(ACCESS_TOKEN_KEY) ?? undefined;
};

const removeAccessToken = async () => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
};

export {
    saveTokenAuth,
    getAccessToken,
    removeAccessToken
}
