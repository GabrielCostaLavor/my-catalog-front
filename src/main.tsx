import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { isStorePreview } from "./shared/lib/store-preview";
import "./index.css";

// Fora do App: a pré-visualização não usa as rotas nem os rastreadores do site.
const StorePreview = lazy(() => import("./pages/store/Preview"));

createRoot(document.getElementById("root")!).render(
  isStorePreview() ? (
    <Suspense fallback={null}>
      <StorePreview />
    </Suspense>
  ) : (
    <App />
  ),
);
