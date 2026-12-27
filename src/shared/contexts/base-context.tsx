import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { authLogoutAction, authMeAction } from "@/domains/auth/action/auth-action";
import { IAuthUser, IMeActionResponse, IProfile, IUser } from "@/domains/auth/types";
import { getAccessToken, removeAccessToken, saveTokenAuth } from "../lib";
import { FIXED_COMPANY_SLUG } from "../lib/public-company";


const LOGIN_PATH = "/login";
const SELECT_WORKSPACE_PATH = "/select-workspace";
const DASHBOARD_PATH = "/dashboard";

/** Rotas acessíveis sem token, dentro de telas que montam o provider. */
const PUBLIC_PATHS = [LOGIN_PATH];

interface IBaseContextProvider {
    children: ReactNode
}

interface IBaseContext {
    user?: IUser | undefined;
    profile?: IProfile | undefined;
    login: (token: string, userData?: IAuthUser) => Promise<void>
    logout: () => Promise<void>
    refreshProfile: () => Promise<void>
    isLogged: boolean
    isLoadingProfile: boolean
    token?: any | undefined,
}

export const BaseContext = createContext<IBaseContext>({
    user: undefined,
    isLogged: false,
    isLoadingProfile: true,
    profile: undefined,
    token: undefined,
    login: async () => { },
    logout: async () => { },
    refreshProfile: async () => { },
})

export const BaseContextProvider: React.FC<IBaseContextProvider> = ({ children }) => {
    const [user, setUser] = useState<IUser>()
    const [profile, setProfile] = useState<IProfile>()
    const [isLogged, setIsLogged] = useState<boolean>(false)
    const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(true)
    const [token, setToken] = useState<any>()

    // Salva o token em `auth_token` e leva à seleção de empresa; só depois de
    // selecionada o usuário segue para o dashboard. No site de uma loja a sessão
    // já é dela, então vai direto.
    const login = async (token: string, userData?: IAuthUser) => {
        await saveTokenAuth(token)
        if (userData) {
            setUser({
                id: userData.id,
                email: userData.email,
                name: userData.name
            })
        }
        window.location.replace(FIXED_COMPANY_SLUG ? DASHBOARD_PATH : SELECT_WORKSPACE_PATH)
    }

    const logout = async () => {
        await authLogoutAction()
        await removeAccessToken()
        window.location.replace(LOGIN_PATH)
    }

    // Só relê o perfil. O access token não é renovado aqui: o refresh depende
    // de cookie e o BaseService não envia cookies (withCredentials: false), então
    // a chamada retornaria 401 e derrubaria a sessão. O /auth/me já devolve a
    // empresa atual a partir do banco, não do token.
    const refreshProfile = async () => {
        const meRes: IMeActionResponse = await authMeAction();
        if (meRes.ok && meRes.data) {
            setProfile(meRes.data);
            setUser(meRes.data.user);
        }
    }

    // A única exigência é ter um workspace selecionado. Não há checagem de assinatura.
    const findUserProfile = async () => {
        const response: IMeActionResponse = await authMeAction()
        if (response.ok && response.data) {
            // Sessão de outra loja, ou da plataforma, não vale neste site.
            if (response.data.storeSlug !== FIXED_COMPANY_SLUG) {
                await removeAccessToken();
                window.location.replace(LOGIN_PATH);
                return;
            }
            setProfile(response.data)
            setUser(response.data.user)
            if (!response.data.companyId && window.location.pathname !== SELECT_WORKSPACE_PATH) {
                window.location.replace(SELECT_WORKSPACE_PATH);
            }
            return;
        }
        if (response.status === 401) {
            await removeAccessToken();
            window.location.replace(LOGIN_PATH);
            return;
        }
    }

    const findTokenAccess = async () => {
        try {
            const token = await getAccessToken()
            setToken(token)
            const path = window.location.pathname
            if (token) {
                if (PUBLIC_PATHS.includes(path)) {
                    window.location.replace(DASHBOARD_PATH)
                    return
                }
                await findUserProfile()
                setIsLogged(true)
                return
            }
            if (!PUBLIC_PATHS.includes(path)) {
                window.location.replace(LOGIN_PATH)
            }
        } finally {
            setIsLoadingProfile(false)
        }
    }

    useEffect(() => {
        findTokenAccess()
    }, [])

    return (
        <BaseContext.Provider value={{ user, profile, isLogged, isLoadingProfile, login, logout, refreshProfile, token }}>
            {children}
        </BaseContext.Provider>
    )
}

export function useBaseContext() {
    const context = useContext(BaseContext);
    if (!context) {
        throw new Error("useBaseContext must be used within an BaseContext");
    }
    return context;
}
