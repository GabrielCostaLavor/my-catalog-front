import BaseService from "@/shared/services/base-service";
import type { ICompanyConfigResponse, ISaveCompanyConfigPayload, IUploadResponse } from "../types";

class CompanyConfigService extends BaseService {
    async find(companyId: number): Promise<ICompanyConfigResponse> {
        return this.get<ICompanyConfigResponse>(`api/companies/${companyId}/config`);
    }

    async save(companyId: number, payload: ISaveCompanyConfigPayload): Promise<ICompanyConfigResponse> {
        return this.update<ICompanyConfigResponse, ISaveCompanyConfigPayload>(
            `api/companies/${companyId}/config`,
            payload,
        );
    }

    async upload(companyId: number, file: FormData): Promise<IUploadResponse> {
        return this.post<IUploadResponse, FormData>(`api/storage/upload/${companyId}`, file, undefined, true);
    }
}

export const companyConfigService = new CompanyConfigService();
