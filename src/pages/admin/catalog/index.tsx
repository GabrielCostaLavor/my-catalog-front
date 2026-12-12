import { Navigate, useParams } from "react-router-dom";
import CatalogContent from "@/domains/dashboard/admin/catalog/components/catalog-content";
import CatalogOverview from "@/domains/dashboard/admin/catalog/components/catalog-overview";
import { isCatalogResource } from "@/domains/dashboard/admin/catalog/types";

export function AdminCatalogOverview() {
  return <CatalogOverview />;
}

export default function AdminCatalogList() {
  const { resource } = useParams();
  if (!isCatalogResource(resource)) return <Navigate to="/admin/dashboard/catalog" replace />;
  // A key remonta a lista ao trocar de cadastro: busca e página voltam ao início.
  return <CatalogContent key={resource} resource={resource} />;
}
