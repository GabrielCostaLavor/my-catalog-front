import { isAxiosError } from "axios";

/** Mensagem de erro da API. As de validação vêm em lista: fica a primeira. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
    const message = isAxiosError(error) ? error.response?.data?.message : undefined;
    return (Array.isArray(message) ? message[0] : message) || fallback;
}
