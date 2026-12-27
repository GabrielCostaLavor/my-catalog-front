import type { StoreTemplate } from "./types";

/** Usado por empresas sem tema, ou com um tema que não existe aqui. */
export const DEFAULT_THEME = "template-1";

interface TemplateEntry {
  label: string;
  description: string;
  load: () => Promise<{ default: StoreTemplate }>;
}

/**
 * Tema da empresa (CompanyConfig.theme) -> template. O import() faz o navegador
 * baixar só o template em uso. Para criar um: uma pasta que exporte um
 * StoreTemplate, uma linha aqui e o valor em EStoreTheme, no backend.
 */
const templates: Record<string, TemplateEntry> = {
  "template-1": {
    label: "Veículos",
    description: "Ficha com ano, km e câmbio, e proposta pelo WhatsApp.",
    load: () => import("./template-1"),
  },
  "template-2": {
    label: "Moda e varejo",
    description: "Vitrine de produtos com carrinho e pedido pelo WhatsApp.",
    load: () => import("./template-2"),
  },
  "template-3": {
    label: "Suplementos",
    description: "Menu por categoria, carrinho lateral e pedido com endereço.",
    load: () => import("./template-3"),
  },
  "template-4": {
    label: "Agência de viagens",
    description: "Pacotes com galeria e pedido de reserva.",
    load: () => import("./template-4"),
  },
  "template-5": {
    label: "Roteiros e experiências",
    description: "Destinos em cartões e reserva direto pelo WhatsApp.",
    load: () => import("./template-5"),
  },
};

/** Temas que a empresa pode escolher nas configurações. */
export const STORE_THEMES = Object.entries(templates).map(([value, { label, description }]) => ({
  value,
  label,
  description,
}));

const resolveTheme = (theme?: string | null) =>
  theme && templates[theme] ? theme : DEFAULT_THEME;

export interface LoadedTemplate {
  /** Pasta do template, usada também pelas cores dele (theme.css). */
  name: string;
  template: StoreTemplate;
}

export async function loadTemplate(theme?: string | null): Promise<LoadedTemplate> {
  const name = resolveTheme(theme);
  if (theme && theme !== name) {
    console.warn(`[vitrine] Tema "${theme}" não tem template. Usando "${name}".`);
  }
  return { name, template: (await templates[name].load()).default };
}
