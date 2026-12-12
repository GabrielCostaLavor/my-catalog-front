import { companiesService } from "../services/companies";
import type {
    ICreateCompanyPayload,
    IListCompaniesResponse,
    IPlansResponse,
    ISingleCompanyResponse,
    IUpdateCompanyPayload,
} from "../types";

function throwFromError(error: any): never {
    const message = error?.response?.data?.message ?? "Ocorreu um erro inesperado.";
    throw new Error(message);
}

/**
 * A API responde HTTP 200/201 mesmo em erro de regra de negócio e põe o
 * status real no corpo (`{ status, message }`). Sem esta checagem o modal
 * mostraria "Empresa criada" quando o e-mail do responsável já existe.
 */
function ensureOk<T extends { status: number; message: string }>(response: T): T {
    if (response.status >= 300) {
        throw new Error(response.message || "Ocorreu um erro inesperado.");
    }
    return response;
}

export async function listCompaniesAction(
    searchParam?: string,
    pageNumber?: string
): Promise<IListCompaniesResponse> {
    return ensureOk(await companiesService.listCompanies(searchParam, pageNumber).catch(throwFromError));
}

export async function getCompanyAction(
    id: number
): Promise<ISingleCompanyResponse> {
    return ensureOk(await companiesService.getCompany(id).catch(throwFromError));
}

export async function createCompanyAction(
    payload: ICreateCompanyPayload
): Promise<ISingleCompanyResponse> {
    return ensureOk(await companiesService.createCompany(payload).catch(throwFromError));
}

export async function updateCompanyAction(
    id: number,
    payload: IUpdateCompanyPayload
): Promise<ISingleCompanyResponse> {
    return ensureOk(await companiesService.updateCompany(id, payload).catch(throwFromError));
}

export async function deleteCompanyAction(
    id: number
): Promise<{ status: number; message: string }> {
    return ensureOk(await companiesService.deleteCompany(id).catch(throwFromError));
}

export async function listPlansAction(): Promise<IPlansResponse> {
    return ensureOk(await companiesService.listPlans().catch(throwFromError));
}
