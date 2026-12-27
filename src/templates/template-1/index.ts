import { getCharacteristic } from "../helpers";
import type { StoreProduct, StoreTemplate } from "../types";
import About from "./About";
import Home from "./Home";
import Layout from "./Layout";
import ProductDetail from "./ProductDetail";
import ProductList from "./ProductList";

const year = (product: StoreProduct) => parseInt(getCharacteristic(product, "Ano"), 10) || 0;
const km = (product: StoreProduct) =>
  parseInt(getCharacteristic(product, "Quilometragem").replace(/\D/g, ""), 10) || 0;

/** Loja de veículos: ficha com ano, km, câmbio e combustível, e proposta pelo WhatsApp. */
const template: StoreTemplate = {
  Layout,
  Home,
  ProductList,
  ProductDetail,
  About,
  sortOptions: [
    { value: "recent", label: "Mais Recentes" },
    { value: "price-asc", label: "Menor Preço", compare: (a, b) => a.finalPrice - b.finalPrice },
    { value: "price-desc", label: "Maior Preço", compare: (a, b) => b.finalPrice - a.finalPrice },
    { value: "year-desc", label: "Ano (Mais Novo)", compare: (a, b) => year(b) - year(a) },
    { value: "km-asc", label: "Menor KM", compare: (a, b) => km(a) - km(b) },
  ],
  pageSize: 9,
  minPriceLimit: 500000,
  filterCharacteristics: ["Cor", "Ano", "Quilometragem", "Combustível", "Câmbio"],
};

export default template;
