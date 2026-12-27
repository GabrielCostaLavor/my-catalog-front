import BaseService from "@/shared/services/base-service";
import {
  IAuthLoginApiResponse,
  ICompanySignInForm,
  IMeApiResponse,
  IRegisterCompanyForm,
  IRegisterUserApiResponse,
  IRegisterUserForm,
  ISignInForm,
} from "../types";

export class AuthService extends BaseService {
  constructor() {
    super();
  }

  async login(payload: ICompanySignInForm): Promise<IAuthLoginApiResponse> {
    return await this.post<IAuthLoginApiResponse, ICompanySignInForm>(
      "api/auth/login",
      payload,
    );
  }

  async loginAdmin(payload: ISignInForm): Promise<IAuthLoginApiResponse> {
    return await this.post<IAuthLoginApiResponse, ISignInForm>(
      "api/auth/login-admin",
      payload,
    );
  }

  async me(): Promise<IMeApiResponse> {
    return await this.get<IMeApiResponse>("api/auth/me");
  }

  async registerUser(payload: IRegisterUserForm): Promise<IRegisterUserApiResponse> {
    return await this.post<IRegisterUserApiResponse, IRegisterUserForm>(
      "api/users/register",
      payload,
    );
  }

  async registerCompanyForUser(payload: IRegisterCompanyForm): Promise<IRegisterUserApiResponse> {
    return await this.post<IRegisterUserApiResponse, IRegisterCompanyForm>(
      "api/companies/register",
      payload,
    );
  }

  async refreshToken(): Promise<{ status: number; message: string; data?: { token: string } }> {
    return await this.post("api/auth/refresh_token", {});
  }

  async logout(): Promise<{ success: boolean }> {
    return await this.delete<{ success: boolean }>("api/auth/logout");
  }

  async myWorkspaces(userId: number): Promise<{ status: number; message: string; data: IWorkspace[] }> {
    return await this.get(`api/companies/my-workspaces/${userId}`);
  }

  async selectWorkspace(userId: number, companyId: number): Promise<{ status: number; message: string }> {
    return await this.update(`api/companies/select-workspace/${userId}/${companyId}`, {});
  }
}

export interface IWorkspace {
  companyId: number;
  name: string | null;
  email: string | null;
  status: string | null;
  role: string | null;
}
