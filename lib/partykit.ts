export const PARTYKIT_HOST =
  process.env.NEXT_PUBLIC_PARTYKIT_HOST ||
  process.env.PARTYKIT_HOST ||
  "127.0.0.1:1999";

export function partyBaseUrl(): string {
  const host = PARTYKIT_HOST;
  const isLocal = host.startsWith("127.") || host.startsWith("localhost");
  const proto = isLocal ? "http" : "https";
  return `${proto}://${host}`;
}

export function partyWsUrl(): string {
  const host = PARTYKIT_HOST;
  const isLocal = host.startsWith("127.") || host.startsWith("localhost");
  const proto = isLocal ? "ws" : "wss";
  return `${proto}://${host}`;
}

export async function partyFetch(
  party: "chat" | "users",
  id: string,
  init?: RequestInit
): Promise<Response> {
  const url = `${partyBaseUrl()}/parties/${party}/${encodeURIComponent(id)}`;
  return fetch(url, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
}
