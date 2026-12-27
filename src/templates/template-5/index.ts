import { createAbout } from "../shared/create-about";
import type { StoreTemplate } from "../types";
import Home from "./Home";
import Layout from "./Layout";
import ProductDetail from "./ProductDetail";
import ProductList from "./ProductList";
import "./theme.css";

/** Roteiros e experiências, com reserva pelo WhatsApp. Veio do journey-mart-main. */
const template: StoreTemplate = {
  Layout,
  Home,
  ProductList,
  ProductDetail,
  About: createAbout(Layout),
  sortOptions: [
    { value: "recent", label: "Mais Recentes" },
    { value: "price-asc", label: "Menor Preço", compare: (a, b) => a.finalPrice - b.finalPrice },
    { value: "price-desc", label: "Maior Preço", compare: (a, b) => b.finalPrice - a.finalPrice },
  ],
};

export default template;
