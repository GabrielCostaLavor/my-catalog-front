import { FIXED_COMPANY_SLUG } from "@/shared/lib/public-company";
import { AuthService } from "../services/auth";
import {
    IAuthLoginResponse,
    IMeActionResponse,
    IMeApiData,
    IProfile,
    IRegisterCompanyForm,
    IRegisterUserForm,
    IRegisterUserResponse,
    ISignInForm,
} from "../types";

const authService = new AuthService();

interface IAuthLoginActionResponse {
    ok: boolean;
    data?: IAuthLoginResponse | undefined;
    message?: string | undefined;
    status?: number | undefined;
}

interface IAuthLogoutActionResponse {
    ok: boolean;
    data?: { success: boolean } | undefined;
    message?: string | undefined;
    status?: number | undefined;
}

function errorMessage(error: unknown, fallback: string) {
    return (
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        fallback
    );
}

function errorStatus(error: unknown) {
    return (error as { response?: { status?: number } })?.response?.status;
}

/** A API devolve o status real no corpo (`{ status, message, data }`). */
async function loginWith(
    request: () => Promise<{ status: number; message: string; data?: IAuthLoginResponse | undefined }>,
): Promise<IAuthLoginActionResponse> {
    try {
        const response = await request();
        const ok = response.status >= 200 && response.status < 300;
        return {
            ok,
            status: response.status,
            message: ok ? undefined : response.message,
            data: ok ? response.data : undefined,
        };
    } catch (error: unknown) {
        return {
            ok: false,
            status: errorStatus(error),
            message: errorMessage(error, "Ocorreu um erro ao autenticar. Tente novamente."),
        };
    }
}

/** No site de uma loja, só entra quem é membro dela. */
export async function authLoginAction(payload: ISignInForm): Promise<IAuthLoginActionResponse> {
    const companySlug = FIXED_COMPANY_SLUG ?? undefined;
    return loginWith(() => authService.login({ ...payload, companySlug }));
}

export async function authLoginAdminAction(payload: ISignInForm): Promise<IAuthLoginActionResponse> {
    return loginWith(() => authService.loginAdmin(payload));
}

export async function authLogoutAction(): Promise<IAuthLogoutActionResponse> {
    try {
        const data = await authService.logout();
        return { ok: true, data };
    } catch (error: unknown) {
        return {
            ok: false,
            status: errorStatus(error),
            message: errorMessage(error, "Ocorreu um erro ao encerrar a sessão."),
        };
    }
}

interface IRegisterUserActionResponse {
    ok: boolean;
    data?: IRegisterUserResponse | undefined;
    message?: string | undefined;
    status?: number | undefined;
}

export async function registerUserAction(
    payload: IRegisterUserForm
): Promise<IRegisterUserActionResponse> {
    try {
        const response = await authService.registerUser(payload);
        const ok = response.status >= 200 && response.status < 300;
        return {
            ok,
            status: response.status,
            message: ok ? undefined : response.message,
            data: ok ? response.data : undefined,
        };
    } catch (error: unknown) {
        return {
            ok: false,
            status: errorStatus(error),
            message: errorMessage(error, "Ocorreu um erro ao cadastrar. Tente novamente."),
        };
    }
}

export async function registerCompanyForUserAction(
    payload: IRegisterCompanyForm
): Promise<IRegisterUserActionResponse> {
    try {
        const response = await authService.registerCompanyForUser(payload);
        const ok = response.status >= 200 && response.status < 300;
        return {
            ok,
            status: response.status,
            message: ok ? undefined : response.message,
            data: ok ? response.data : undefined,
        };
    } catch (error: unknown) {
        return {
            ok: false,
            status: errorStatus(error),
            message: errorMessage(error, "Ocorreu um erro ao cadastrar a empresa. Tente novamente."),
        };
    }
}

/** Converte a resposta crua de /api/auth/me no perfil usado pelo front. */
function toProfile(me: IMeApiData): IProfile {
    return {
        user: { id: me.id, name: me.name, email: me.email },
        companyId: me.companyId ?? null,
        companyName: me.companyName ?? null,
        storeSlug: me.storeSlug ?? null,
        super: Boolean(me.super),
        role: me.role ?? "",
        profiles: me.role ? [me.role] : [],
        permissions: me.permissions ?? [],
        hasCompany: Boolean(me.companyId),
    };
}

export async function authMeAction(): Promise<IMeActionResponse> {
    try {
        const response = await authService.me();
        const ok = response.status >= 200 && response.status < 300;
        return {
            ok,
            status: response.status,
            message: ok ? undefined : response.message,
            data: ok && response.data ? toProfile(response.data) : undefined,
        };
    } catch (error: unknown) {
        return {
            ok: false,
            status: errorStatus(error),
            message: errorMessage(error, "Ocorreu um erro ao obter os dados do usuário. Tente novamente."),
        };
    }
}

export async function refreshTokenAction(): Promise<{ ok: boolean; token?: string | undefined; message?: string | undefined }> {
    try {
        const response = await authService.refreshToken();
        const ok = response.status >= 200 && response.status < 300;
        return { ok, token: ok ? response.data?.token : undefined, message: ok ? undefined : response.message };
    } catch {
        return { ok: false, message: 'ERR_SESSION_EXPIRED' };
    }
}

export async function myWorkspacesAction(userId: number) {
    try {
        const response = await authService.myWorkspaces(userId);
        const ok = response.status >= 200 && response.status < 300;
        return { ok, data: ok ? response.data : undefined, status: response.status };
    } catch {
        return { ok: false, data: undefined };
    }
}

export async function selectWorkspaceAction(userId: number, companyId: number) {
    try {
        const response = await authService.selectWorkspace(userId, companyId);
        const ok = response.status >= 200 && response.status < 300;
        return { ok, message: response.message, status: response.status };
    } catch {
        return { ok: false };
    }
}
