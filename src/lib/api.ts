import { useAuthStore } from "@/store/auth";

const API_BASE_URL = "/api";

interface ApiResponse<T> {
  status: number;
  data: T;
  message?: string;
}

interface ApiError {
  status: number;
  message: string;
}

export class ApiRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

async function doRefresh(): Promise<string | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!response.ok) return null;

    const body = (await response.json()) as ApiResponse<{ accessToken: string }>;
    const newToken = body.data.accessToken;
    useAuthStore.getState().setAccessToken(newToken);
    return newToken;
  } catch {
    return null;
  }
}

async function tryRefresh(): Promise<string | null> {
  if (isRefreshing) return refreshPromise;

  isRefreshing = true;
  refreshPromise = doRefresh().finally(() => {
    isRefreshing = false;
    refreshPromise = null;
  });

  return refreshPromise;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const token = useAuthStore.getState().accessToken;
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  // On 401, try refreshing the token and retry once
  if (response.status === 401 && endpoint !== "/auth/refresh") {
    const newToken = await tryRefresh();

    if (newToken) {
      (headers as Record<string, string>)["Authorization"] = `Bearer ${newToken}`;

      const retryResponse = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: "include",
      });

      const retryBody = await retryResponse.json();

      if (!retryResponse.ok) {
        const error = retryBody as ApiError;
        throw new ApiRequestError(error.status || retryResponse.status, error.message || "Request failed");
      }

      return retryBody as ApiResponse<T>;
    }

    // Refresh failed — log out and redirect
    useAuthStore.getState().logout();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new ApiRequestError(401, "Session expired. Please log in again.");
  }

  const body = await response.json();

  if (!response.ok) {
    const error = body as ApiError;
    throw new ApiRequestError(error.status || response.status, error.message || "Request failed");
  }

  return body as ApiResponse<T>;
}
