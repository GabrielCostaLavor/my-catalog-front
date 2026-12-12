import BaseService from "@/shared/services/base-service";
import type {
    ICreateCompanyPayload,
    IListCompaniesResponse,
    IPlansResponse,
    ISingleCompanyResponse,
    IUpdateCompanyPayload,
} from "../types";

class CompaniesService extends BaseService {
    async listCompanies(searchParam?: string, pageNumber?: string): Promise<IListCompaniesResponse> {
        const params: Record<string, string> = {};
        if (searchParam) params["searchParam"] = searchParam;
        if (pageNumber) params["pageNumber"] = pageNumber;
        return this.get<IListCompaniesResponse>("api/companies", params);
    }

    async getCompany(id: number): Promise<ISingleCompanyResponse> {
        return this.get<ISingleCompanyResponse>(`api/companies/${id}`);
    }

    async createCompany(payload: ICreateCompanyPayload): Promise<ISingleCompanyResponse> {
        return this.post<ISingleCompanyResponse, ICreateCompanyPayload>("api/companies", payload);
    }

    async updateCompany(id: number, payload: IUpdateCompanyPayload): Promise<ISingleCompanyResponse> {
        return this.patch<ISingleCompanyResponse, IUpdateCompanyPayload>(`api/companies/${id}`, payload);
    }

    async deleteCompany(id: number): Promise<{ status: number; message: string }> {
        return this.delete<{ status: number; message: string }>(`api/companies/${id}`);
    }

    async listPlans(): Promise<IPlansResponse> {
        return this.get<IPlansResponse>("api/companies/plans");
    }
}

export const companiesService = new CompaniesService();
