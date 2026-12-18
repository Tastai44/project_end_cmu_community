/**
 * Single entry point for data access. UI code imports `api` from here and nothing else.
 *
 * With VITE_API_URL set (e.g. http://localhost:8080/api) the app talks to the CMU Explore .NET API (./http).
 * Without it, everything stays in this browser's IndexedDB store (./local), seeded with sample data.
 */
import { DataApi } from "./api";
import { ApiClient, AccessTokenProvider } from "./http/client";
import { ChangeFeed } from "./http/changeFeed";
import { createSignalRSource } from "./http/liveUpdates";
import { createHttpApi } from "./http/httpApi";
import { LocalStore } from "./local/store";
import { createLocalApi } from "./local/repositories";
import { seed } from "./local/seed";

export type { DataApi } from "./api";
/** Client-generated id, for code that needs an id before the create call resolves. */
export { newId } from "./ids";

const apiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

/** "api" when VITE_API_URL is set, otherwise "local" (browser store). */
export const dataMode: "api" | "local" = apiUrl ? "api" : "local";

const client = new ApiClient(apiUrl ?? "");
const store = apiUrl ? undefined : new LocalStore();

/** With the API, watches update when its SignalR hub reports a change (polling while it is unreachable). */
const feed = () => new ChangeFeed(createSignalRSource(`${apiUrl}/hubs/changes`, () => client.accessToken()));

export const api: DataApi = store ? createLocalApi(store) : createHttpApi(client, feed());

/** Where the API's access token comes from (AuthProvider sets it). No effect in local mode. */
export function setAccessTokenProvider(provider: AccessTokenProvider) {
	client.setAccessTokenProvider(provider);
}

/** Must resolve before the app renders. The API seeds itself; the local store is seeded when empty. */
export async function initData(): Promise<void> {
	if (!store) return;
	const empty = await store.init();
	if (empty) await seed(store);
}
