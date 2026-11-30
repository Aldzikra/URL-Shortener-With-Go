import { clearAuth, getToken } from "@/lib/auth";
import type { LinkItem, User } from "@/lib/types";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
};

async function request<T>(
  path: string,
  { method = "GET", body, auth = true }: RequestOptions = {},
): Promise<T> {
  const headers = new Headers();

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearAuth();
    }

    const message =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : typeof payload === "string" && payload
          ? payload.replace(/^ERROR:\s*/i, "")
          : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export function registerUser(input: {
  username: string;
  email: string;
  password: string;
}) {
  return request<User>("/api/auth/register", {
    method: "POST",
    body: input,
    auth: false,
  });
}

export function loginUser(input: { email: string; password: string }) {
  return request<{ token: string; user: User }>("/api/auth/login", {
    method: "POST",
    body: input,
    auth: false,
  });
}

export function listLinks() {
  return request<LinkItem[]>("/api/urls/");
}

export function createLink(input: {
  original_url: string;
  expires_at?: string | null;
}) {
  return request<LinkItem>("/api/urls/", {
    method: "POST",
    body: input,
  });
}

export function updateLink(
  id: string,
  input: {
    original_url?: string;
    expires_at?: string | null;
    is_active?: boolean;
  },
) {
  return request<LinkItem>(`/api/urls/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: input,
  });
}

export function deleteLink(id: string) {
  return request<void>(`/api/urls/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
