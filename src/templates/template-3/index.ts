import { createAbout } from "../shared/create-about";
import type { StoreTemplate } from "../types";
import Cart from "./Cart";
import Home from "./Home";
import Layout from "./Layout";
import ProductDetail from "./ProductDetail";
import ProductList from "./ProductList";
import "./theme.css";

/** Suplementos, com menu por categoria e carrinho lateral. Veio do nutri-flow-cart-main. */
const template: StoreTemplate = {
  Layout,
  Home,
  ProductList,
  ProductDetail,
  About: createAbout(Layout),
  Cart,
  sortOptions: [
    { value: "recent", label: "Mais Recentes" },
    { value: "price-asc", label: "Menor Preço", compare: (a, b) => a.finalPrice - b.finalPrice },
    { value: "price-desc", label: "Maior Preço", compare: (a, b) => b.finalPrice - a.finalPrice },
    { value: "name", label: "Nome", compare: (a, b) => a.name.localeCompare(b.name, "pt-BR") },
  ],
};

export default template;
