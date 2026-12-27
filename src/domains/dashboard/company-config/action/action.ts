import { getApiErrorMessage } from "@/shared/lib/api-error";
import { companyConfigService } from "../services/company-config";
import type { ICompanyConfig, ISaveCompanyConfigPayload, IUploadedFile } from "../types";

function throwFromError(error: unknown): never {
    throw new Error(getApiErrorMessage(error, "Ocorreu um erro inesperado."));
}

export async function getCompanyConfigAction(companyId: number): Promise<ICompanyConfig> {
    return (await companyConfigService.find(companyId).catch(throwFromError)).data;
}

export async function saveCompanyConfigAction(
    companyId: number,
    payload: ISaveCompanyConfigPayload,
): Promise<ICompanyConfig> {
    return (await companyConfigService.save(companyId, payload).catch(throwFromError)).data;
}

export async function uploadCompanyFileAction(companyId: number, file: FormData): Promise<IUploadedFile> {
    return (await companyConfigService.upload(companyId, file).catch(throwFromError)).data;
}
