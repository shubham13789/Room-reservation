import { apiRequest } from "@/lib/api";

interface LoginResponse {
  accessToken: string;
  isTwoFAEnabled: boolean;
}

interface SignupResponse {
  id: number;
  qrCode: string;
  accessToken: string;
}

interface TwoFAResponse {
  accessToken: string;
}

export async function login(email: string, password: string) {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signup(email: string, password: string, fullName: string, otp?: string) {
  return apiRequest<SignupResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password, fullName, ...(otp && { otp }) }),
  });
}

export async function verify2FA(otp: string) {
  return apiRequest<TwoFAResponse>("/auth/2fa/authenticate", {
    method: "POST",
    body: JSON.stringify({ otp }),
  });
}

export async function logout() {
  return apiRequest<void>("/auth/logout", {
    method: "POST",
  });
}

interface RefreshResponse {
  accessToken: string;
}

export async function refreshToken() {
  return apiRequest<RefreshResponse>("/auth/refresh", {
    method: "POST",
  });
}

interface GoogleSSOCallbackResponse {
  id: number;
  accessToken: string;
}

export async function googleSSOCallback(code: string) {
  return apiRequest<GoogleSSOCallbackResponse>("/auth/google-sso/callback", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}
