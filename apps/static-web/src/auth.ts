import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;
export const authConfigured = Boolean(authUrl);
export const authClient = authConfigured
  ? createAuthClient(authUrl, { adapter: BetterAuthReactAdapter() })
  : null;

export async function getAccessToken(): Promise<string> {
  if (!authClient) throw new Error("Authentication is not configured yet.");
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Your session expired. Please sign in again.");
  return data.token;
}