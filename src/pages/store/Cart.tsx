import { Navigate } from "react-router-dom";
import { storeRoutes } from "@/shared/lib/store-routes";
import { useStoreTemplate } from "./StoreShell";

/** Nem todo template vende pelo carrinho. */
const CartPage = () => {
  const { Cart } = useStoreTemplate();
  return Cart ? <Cart /> : <Navigate to={storeRoutes.products} replace />;
};

export default CartPage;
