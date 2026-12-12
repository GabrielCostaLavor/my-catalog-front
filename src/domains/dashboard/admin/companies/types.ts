export interface IPlan {
    id: number;
    name: string | null;
    users: number | null;
    connections: number | null;
    queues: number | null;
    value: number | null;
}

export interface ICompany {
    id: number;
    name: string | null;
    document: string | null;
    phone: string | null;
    email: string | null;
    url: string | null;
    slug: string;
    status: boolean | null;
    dueDate: string | null;
    recurrence: string | null;
    language: string | null;
    planId: number | null;
    personal: boolean;
    createdAt: string;
    updatedAt: string;
    plan?: IPlan | null | undefined;
    user?: { id: number; name: string | null; email: string } | undefined;
    _count?: { membership: number; products: number } | undefined;
}

export interface ICreateCompanyPayload {
    name: string;
    document?: string | undefined;
    phone?: string | undefined;
    email?: string | undefined;
    url?: string | undefined;
    status?: boolean | undefined;
    planId?: number | undefined;
    dueDate?: string | undefined;
    recurrence?: string | undefined;
    language?: string | undefined;
    ownerName: string;
    ownerEmail: string;
    ownerPassword: string;
}

export interface IUpdateCompanyPayload {
    name?: string | undefined;
    slug?: string | undefined;
    document?: string | undefined;
    phone?: string | undefined;
    email?: string | undefined;
    url?: string | undefined;
    status?: boolean | undefined;
    planId?: number | undefined;
    dueDate?: string | undefined;
    recurrence?: string | undefined;
    language?: string | undefined;
}

export interface IListCompaniesResponse {
    status: number;
    message: string;
    data?: {
        companies: ICompany[];
        count: number;
        hasMore: boolean;
    } | undefined;
}

export interface ISingleCompanyResponse {
    status: number;
    message: string;
    data?: ICompany | undefined;
}

export interface IPlansResponse {
    status: number;
    message: string;
    data?: IPlan[] | undefined;
}
