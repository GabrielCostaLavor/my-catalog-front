import { createAbout } from "../shared/create-about";
import { isFeatured } from "../helpers";
import type { StoreTemplate } from "../types";
import Cart from "./Cart";
import Home from "./Home";
import Layout from "./Layout";
import ProductDetail from "./ProductDetail";
import ProductList from "./ProductList";
import "./theme.css";

/** Moda e varejo, com carrinho. Veio do promo-cart-send-main. */
const template: StoreTemplate = {
  Layout,
  Home,
  ProductList,
  ProductDetail,
  About: createAbout(Layout),
  Cart,
  sortOptions: [
    { value: "recent", label: "Mais Recentes" },
    { value: "featured", label: "Destaques", compare: (a, b) => Number(isFeatured(b)) - Number(isFeatured(a)) },
    { value: "price-asc", label: "Menor Preço", compare: (a, b) => a.finalPrice - b.finalPrice },
    { value: "price-desc", label: "Maior Preço", compare: (a, b) => b.finalPrice - a.finalPrice },
  ],
};

export default template;
