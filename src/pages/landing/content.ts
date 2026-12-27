import { buildWhatsappUrl } from "@/lib/utils";

/** Nome do produto. Troque em VITE_PLATFORM_NAME. */
export const PLATFORM_NAME = (import.meta.env.VITE_PLATFORM_NAME as string | undefined)?.trim() || "My Catalog";

/** Conversa com quem vende o produto (VITE_SALES_WHATSAPP), ou null se não há número. */
export const SALES_URL = buildWhatsappUrl(
  (import.meta.env.VITE_SALES_WHATSAPP as string | undefined) ?? "",
  `Olá! Quero um catálogo online com o ${PLATFORM_NAME}.`,
);

export const SECTIONS = [
  { id: "modelos", label: "Modelos" },
  { id: "pedido", label: "Como funciona" },
  { id: "recursos", label: "Recursos" },
  { id: "duvidas", label: "Dúvidas" },
];

export const ORDER_STEPS = [
  {
    title: "O cliente escolhe",
    text: "Ele abre o link da loja no celular ou no computador, busca, filtra e separa o que quer. Sem baixar aplicativo.",
  },
  {
    title: "O WhatsApp toca",
    text: "A mensagem chega com os itens, as quantidades, o total e os dados do cliente. Você combina entrega e pagamento ali mesmo.",
  },
  {
    title: "O painel guarda",
    text: "O pedido também fica nas solicitações do painel, com o status e o histórico do cliente. Nada se perde na conversa.",
  },
];

export const FEATURES = [
  {
    title: "Na loja",
    items: [
      "Busca e filtros por categoria, marca e preço",
      "Fotos, descrição, ficha técnica e preço promocional",
      "Carrinho, proposta ou reserva, conforme o modelo",
      "Banners em imagem ou vídeo, separados para celular e computador",
    ],
  },
  {
    title: "No painel",
    items: [
      "Cadastro de produtos, categorias, marcas, modelos e tags",
      "Pedidos, clientes e vendas no mesmo lugar",
      "Equipe com perfil de administrador e de vendedor",
      "Prévia da loja antes de salvar qualquer mudança",
    ],
  },
  {
    title: "Para divulgar",
    items: [
      "Um link para cada produto, pronto para compartilhar",
      "Sua logo, seus contatos e o endereço da sua loja",
      "Google Tag Manager e Pixel do Facebook",
      "Relatório de acessos da loja",
    ],
  },
];

export const QUESTIONS = [
  {
    question: "O cliente paga pelo site?",
    answer:
      "Não. O pedido chega pronto no WhatsApp da loja, e você combina o pagamento e a entrega direto com o cliente.",
  },
  {
    question: "Preciso instalar alguma coisa?",
    answer: "Não. A loja e o painel abrem no navegador, no celular ou no computador.",
  },
  {
    question: "Posso usar o endereço da minha empresa?",
    answer: "Sim. Cada loja é publicada separada, no endereço dela, com a sua logo e os seus contatos.",
  },
  {
    question: "Dá para trocar o modelo depois?",
    answer: "Sim, pelo painel. Os produtos, os contatos e os pedidos continuam os mesmos; só o visual muda.",
  },
  {
    question: "Mais de uma pessoa pode usar o painel?",
    answer:
      "Sim. O administrador cuida de tudo, e o vendedor vê só os clientes, as vendas e os pedidos.",
  },
];
