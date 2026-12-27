import { formatPrice, getCharacteristic } from "../helpers";
import type { StoreProduct } from "../types";

/** Dados do VehicleCard a partir do produto. O que não foi cadastrado vira "—". */
export const toVehicleCard = (product: StoreProduct) => ({
  slug: product.slug,
  name: product.name,
  price: formatPrice(product.finalPrice),
  year: getCharacteristic(product, "Ano") || "—",
  km: getCharacteristic(product, "Quilometragem") || "—",
  transmission: getCharacteristic(product, "Câmbio") || "—",
  fuel: getCharacteristic(product, "Combustível") || "—",
  location: product.brand || "Disponível",
  image: product.image,
});
