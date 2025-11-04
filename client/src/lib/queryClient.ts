import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

const API_BASE = (import.meta as any)?.env?.VITE_API_BASE_URL || "";

export async function apiRequest(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const finalUrl = url.startsWith("/api/") ? `${API_BASE}${url}` : url;
  const res = await fetch(finalUrl, {
    method: 'GET',
    credentials: "include",
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    }
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const joined = queryKey.join("/") as string;
    const finalUrl = joined.startsWith("/api/") ? `${API_BASE}${joined}` : joined;
    const res = await fetch(finalUrl, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 0, // No cache
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
