import "server-only";

import {
  STATUS_BAD_REQUEST,
  STATUS_BAD_GATEWAY,
  STATUS_CONFLICT,
  STATUS_CREATED,
  STATUS_FORBIDDEN,
  STATUS_INTERNAL_SERVER_ERROR,
  STATUS_NOT_FOUND,
  STATUS_NO_CONTENT,
  STATUS_OK,
  STATUS_UNAUTHORIZED,
  STATUS_SERVICE_UNAVAILABLE,
  STATUS_GATEWAY_TIMEOUT,
  type StatusName,
} from "@/lib/status_code";

export type Metapaging = {
  total_data: number;
  total_page: number;
  current_page: number;
  page_size: number;
};

// Every list endpoint answers with the same `list` + `metapaging` wrapper, never a bare array.
export type ApiList<T> = {
  list: T[];
  metapaging: Metapaging;
};

export type ApiEnvelope<T = unknown> = {
  success?: boolean;
  code?: number;
  status?: StatusName;
  message?: string;
  data?: T;
};

function statusNameFromCode(code: number): StatusName {
  switch (code) {
    case 200:
      return STATUS_OK;
    case 201:
      return STATUS_CREATED;
    case 204:
      return STATUS_NO_CONTENT;
    case 400:
      return STATUS_BAD_REQUEST;
    case 401:
      return STATUS_UNAUTHORIZED;
    case 403:
      return STATUS_FORBIDDEN;
    case 404:
      return STATUS_NOT_FOUND;
    case 409:
      return STATUS_CONFLICT;
    case 502:
      return STATUS_BAD_GATEWAY;
    case 503:
      return STATUS_SERVICE_UNAVAILABLE;
    case 504:
      return STATUS_GATEWAY_TIMEOUT;
    default:
      return STATUS_INTERNAL_SERVER_ERROR;
  }
}

// Endpoints with no per-user credential yet are gated by the shared client secret instead.
export function clientSecret() {
  const secret = process.env.CLIENT_SECRET;
  if (!secret) {
    throw new Error("CLIENT_SECRET is not configured");
  }
  return secret;
}

export async function callApi<T = unknown>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string;
    revalidate?: number;
    // Other services (e.g. the LMS) pass their configured origin explicitly.
    baseUrl?: string;
    timeoutMs?: number;
  } = {}
): Promise<ApiEnvelope<T>> {
  const baseUrl = options.baseUrl ?? process.env.API_BASE_URL;
  if (!baseUrl) {
    throw new Error("API_BASE_URL is not configured");
  }

  const { method = "POST", body, token, revalidate } = options;

  try {
    const response = await fetch(new URL(path, baseUrl).toString(), {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...(options.timeoutMs ? { signal: AbortSignal.timeout(options.timeoutMs) } : {}),
      // Per-user data must never be cached; only public lookups opt into revalidation.
      ...(revalidate === undefined
        ? { cache: "no-store" as const }
        : { next: { revalidate } }),
    });

    if (response.status === 204) {
      return { success: true, code: response.status, status: STATUS_NO_CONTENT };
    }

    const data = (await response
      .json()
      .catch(() => null)) as ApiEnvelope<T> | null;

    if (!data) {
      return {
        success: response.ok ? false : undefined,
        code: response.ok ? 502 : response.status,
        status: response.ok ? STATUS_BAD_GATEWAY : statusNameFromCode(response.status),
        message: "Invalid response from server",
      };
    }

    // HTTP status is authoritative, including proxy failures with misleading response bodies.
    return {
      ...data,
      code: response.status,
      status: statusNameFromCode(response.status),
    };
  } catch {
    return {
      success: false,
      code: 503,
      status: STATUS_SERVICE_UNAVAILABLE,
      message: "The API is temporarily unavailable. Please try again.",
    };
  }
}
