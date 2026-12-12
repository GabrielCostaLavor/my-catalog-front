import BaseService from "@/shared/services/base-service";
import type {
    ApiResponse,
    CatalogCompany,
    CatalogPage,
    CatalogResource,
    CatalogRowMap,
    CatalogSummary,
} from "../types";

export interface CatalogQuery {
    companyId?: number | null;
    searchParam?: string;
    pageNumber?: number;
}

/** A API responde 200 mesmo em erro de regra e põe o status real no corpo. */
function unwrap<T>(response: ApiResponse<T>): T {
    if (response.status >= 300 || response.data === undefined) {
        throw new Error(response.message || "Ocorreu um erro inesperado.");
    }
    return response.data;
}

/** Catálogo de todas as empresas, só para o super admin (/api/admin/catalog). */
class AdminCatalogService extends BaseService {
    async companies(): Promise<CatalogCompany[]> {
        return unwrap(await this.get<ApiResponse<CatalogCompany[]>>("api/admin/catalog/companies"));
    }

    async summary(companyId?: number | null): Promise<CatalogSummary> {
        const params: Record<string, string> = {};
        if (companyId) params["companyId"] = String(companyId);
        return unwrap(await this.get<ApiResponse<CatalogSummary>>("api/admin/catalog/summary", params));
    }

    async list<R extends CatalogResource>(
        resource: R,
        query: CatalogQuery,
    ): Promise<CatalogPage<CatalogRowMap[R]>> {
        const params: Record<string, string> = {};
        if (query.companyId) params["companyId"] = String(query.companyId);
        if (query.searchParam) params["searchParam"] = query.searchParam;
        if (query.pageNumber) params["pageNumber"] = String(query.pageNumber);
        return unwrap(
            await this.get<ApiResponse<CatalogPage<CatalogRowMap[R]>>>(`api/admin/catalog/${resource}`, params),
        );
    }
}

export const adminCatalogService = new AdminCatalogService();
