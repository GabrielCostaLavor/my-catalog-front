import { dashboardApi } from "@/lib/api";

const DEFAULT_GTM_ID = import.meta.env.VITE_GTM_ID;
let gtmId: string | undefined = DEFAULT_GTM_ID;

let initialized = false;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export const getGtmId = () => gtmId;

export const setGtmId = (id?: string) => {
  // Allow overriding the GTM id at runtime (e.g. value returned by API)
  gtmId = id || DEFAULT_GTM_ID;
};

export const isGtmLoaded = () => {
  if (initialized) return true;
  if (typeof document === "undefined") return false;
  return !!document.getElementById("gtm-script");
};

export const initGoogleTagManager = () => {
  if (!gtmId) {
    console.warn("VITE_GTM_ID não configurado");
    return { ok: false as const, reason: "MISSING_ID" as const };
  }

  if (initialized || isGtmLoaded()) {
    return { ok: true as const, already: true as const };
  }

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "gtm.js", "gtm.start": new Date().getTime() });

  const script = document.createElement("script");
  script.id = "gtm-script";
  script.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`;
  document.head.appendChild(script);

  const noscript = document.createElement("noscript");
  noscript.id = "gtm-noscript";
  noscript.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`;
  document.body.prepend(noscript);

  initialized = true;
  console.info(`[GTM] inicializado com ID ${gtmId}`);
  return { ok: true as const };
};

export const pushDataLayerEvent = (event: string, payload?: Record<string, unknown>) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...payload });
};

export const initGoogleTagManagerFromApi = async () => {
  try {
    const response = await dashboardApi.getPublicGoogleTagId();
    const apiId =
      response?.data?.data?.google_tag_id || response?.data?.data?.googleTagId || null;

    if (!apiId) {
      console.info("[GTM] google_tag_id ausente na API; GTM não será inicializado");
      return { ok: false as const, reason: "MISSING_ID" as const };
    }

    setGtmId(apiId);
    return initGoogleTagManager();
  } catch (error) {
    console.error("[GTM] erro ao buscar google_tag_id da API", error);
    return { ok: false as const, reason: "API_ERROR" as const };
  }
};
