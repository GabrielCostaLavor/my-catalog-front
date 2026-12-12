import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import { IService } from "@/shared/types/index";

import { getAccessToken, removeAccessToken } from "@/shared/lib/index";
import { EHttpMethod } from "@/shared/types/http-methods";

export default class BaseService {
    private http: AxiosInstance;
    private baseURL = (import.meta.env["VITE_API_BASE"] as string | undefined) ?? "";
    private static autorizationToken: string;

    constructor() {
        this.http = axios.create({
            baseURL: this.baseURL,
            withCredentials: false,
            headers: {},
            maxBodyLength: Infinity,
        });
        this.service();
    }

    public getBaseURL(): string {
        return this.baseURL;
    }

    // Set up request headers dynamically
    private async setupHeaders(hasAttachment = false, hasAuthorization = true) {
        const headers: Record<string, string> = {};
        if (hasAuthorization && BaseService.autorizationToken) headers["Authorization"] = `Bearer ${BaseService.autorizationToken}`
        // Determine Content-Type based on hasAttachment flag
        return {
            ...(hasAttachment ? { "Content-Type": "multipart/form-data" } : { "Content-Type": "application/json" }),
            ...headers,
        };
    }

    // Initialize service configuration
    public service() {
        this.injectInterceptors();
        return this;
    }

    // Generic GET Verb action
    public async get<T>(
        url: string,
        params?: IService.IParams,
        hasAttachment = false
    ): Promise<T> {
        return this.request<T>(EHttpMethod.GET, url, {
            params,
            headers: await this.setupHeaders(hasAttachment),
        });
    }

    // Generic POST Verb action
    public async post<T, P>(
        url: string,
        payload: P,
        params?: IService.IParams,
        hasAttachment = false
    ): Promise<T> {
        return this.request<T>(EHttpMethod.POST, url, {
            params,
            data: payload,
            headers: await this.setupHeaders(hasAttachment),
        });
    }

    // Generic UPDATE Verb action
    public async update<T, P>(
        url: string,
        payload: P,
        params?: IService.IParams,
        hasAttachment = false
    ): Promise<T> {
        return this.request<T>(EHttpMethod.PUT, url, {
            params,
            data: payload,
            headers: await this.setupHeaders(hasAttachment),
        });
    }

    // Generic PATCH Verb action
    public async patch<T, P>(
        url: string,
        payload: P,
        params?: IService.IParams,
        hasAttachment = false
    ): Promise<T> {
        return this.request<T>(EHttpMethod.PATCH, url, {
            params,
            data: payload,
            headers: await this.setupHeaders(hasAttachment),
        });
    }

    // Generic DELETE Verb action
    public async delete<T>(
        url: string,
        params?: IService.IParams,
        hasAttachment = false
    ): Promise<T> {
        return this.request<T>(EHttpMethod.DELETE, url, {
            params,
           headers: hasAttachment ? await this.setupHeaders(hasAttachment) : {},
        });
    }

    // Handle HTTP requests
    private async request<T>(
        method: EHttpMethod,
        url: string,
        options: AxiosRequestConfig,
    ): Promise<T> {
        try {
            const response: AxiosResponse<T> = await this.http.request<T>({
                method,
                url,
                ...options,
            });

            return response.data;
        } catch (error: any) {

            return this.normalizeError(error);
        }
    }

    // Inject interceptors for request and response
    private injectInterceptors() {
        // Set up request interceptor
        this.http.interceptors.request.use(async (request) => {
            const token = await this.getToken()
            if (token) {
                BaseService.autorizationToken = token
                request.headers.Authorization = `Bearer ${BaseService.autorizationToken}`
            }

            return request;
        });


        // Set up response interceptor
        this.http.interceptors.response.use(
            (response) => {
                return response;
            },

            async (error) => {
                if (error.response?.status === 401) {
                    await removeAccessToken();
                    if (typeof window !== 'undefined') {
                        const isAdmin = window.location.pathname.startsWith('/admin');
                        window.location.href = isAdmin ? '/login-admin' : '/login';
                    }
                }
                return Promise.reject(error);
            }
        );
    }

    // Normalize errors
    private normalizeError(error: any) {
        return Promise.reject(error);
    }

    private async getToken() {
        return await getAccessToken()
    }

    public redirectByPath(path: string) {
        if (typeof window !== 'undefined') {
            window.location.href = path;
        }
    }
}
