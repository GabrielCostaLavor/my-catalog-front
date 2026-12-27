export type BannerType = "image" | "video";
export type BannerPlatform = "all" | "desktop" | "mobile";

export interface ICompanyBannerPayload {
    type: BannerType;
    platform: BannerPlatform;
    /** Endereço devolvido pelo upload. */
    url: string;
    title: string | null;
    description: string | null;
    link: string | null;
    active: boolean;
}

export interface ICompanyBanner extends ICompanyBannerPayload {
    id: number;
    order: number;
}

export interface ICompanyConfig {
    company: { id: number; name: string | null };
    theme: string;
    logo_url: string | null;
    banners: ICompanyBanner[];
}

/** A lista de banners substitui a anterior, na ordem enviada. */
export interface ISaveCompanyConfigPayload {
    theme: string;
    logo_url: string | null;
    banners: ICompanyBannerPayload[];
}

export interface ICompanyConfigResponse {
    status: number;
    message: string;
    data: ICompanyConfig;
}

export interface IUploadedFile {
    key: string;
    url: string;
    contentType: string;
}

export interface IUploadResponse {
    status: number;
    message: string;
    data: IUploadedFile;
}
