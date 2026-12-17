import { authClient } from "./auth-client";

const BASE = process.env.NEXT_PUBLIC_SERVER_URL;

export async function api(path: string, method = "GET", body?: unknown) {
  const { data } = await authClient.token();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(data?.token ? { Authorization: `Bearer ${data.token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Request failed");
  return json;
}