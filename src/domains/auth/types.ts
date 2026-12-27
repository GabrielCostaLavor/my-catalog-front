export interface ISignInForm {
    email: string;
    password: string;
}

export interface ICompanySignInForm extends ISignInForm {
    /** No site de uma loja: a API só aceita membros dela. */
    companySlug?: string | undefined;
}

export interface IRegisterUserForm {
    name: string;
    email: string;
    password: string;
    phone?: string | undefined;
    document: string;
}

export interface IRegisterCompanyForm {
    name: string;
    email: string;
    phone: string;
    document: string;
}

export interface IRegisterUserResponse {
    id: number;
    name: string | null;
    email: string;
}

export interface IRegisterUserApiResponse {
    status: number;
    message: string;
    data?: IRegisterUserResponse | undefined;
}

export interface IAuthUser {
    id: number
    name: string | null
    email: string
    super: boolean
    currentCompanyId: number | null
    role?: string | undefined
    permissions?: string[] | undefined
}

export interface IAuthLoginResponse {
    token: string
    user: IAuthUser
}

export interface IAuthLoginApiResponse {
    status: number;
    message: string;
    data?: IAuthLoginResponse | undefined;
}

export interface IProfile {
    user: IUser;
    companyId: number | null;
    super: boolean;
    companyName?: string | null | undefined;
    /** Loja a que a sessão está presa, ou null na sessão da plataforma. */
    storeSlug: string | null;
    role: string;
    profiles: string[];
    permissions: string[];
    hasCompany: boolean;
}

/** Resposta crua de GET /api/auth/me. */
export interface IMeApiData {
    id: number;
    name: string | null;
    email: string;
    super: boolean | null;
    companyId: number | null;
    companyName?: string | null | undefined;
    storeSlug?: string | null | undefined;
    role?: string | undefined;
    permissions?: string[] | undefined;
}

export interface IMeApiResponse {
    status: number;
    message: string;
    data?: IMeApiData | undefined;
}

export interface IUser {
    id: number;
    email: string;
    name: string | null;
    phone?: string | null | undefined;
}

export interface IMeActionResponse {
    ok: boolean;
    data?: IProfile | undefined;
    message?: string | undefined;
    status?: number | undefined;
}
