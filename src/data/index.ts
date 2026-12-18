/**
 * Single entry point for data access. UI code imports `api` from here and nothing else.
 *
 * To switch to the real backend, write an HTTP implementation of `DataApi` (./api.ts) and
 * export it here instead of the local one. No UI code needs to change.
 */
import { DataApi } from "./api";
import { LocalStore } from "./local/store";
import { createLocalApi } from "./local/repositories";
import { seed } from "./local/seed";

export type { DataApi } from "./api";
/** Client-generated id, for code that needs an id before the create call resolves. */
export { newId } from "./local/repositories";

const store = new LocalStore();

export const api: DataApi = createLocalApi(store);

/** Must resolve before the app renders. */
export async function initData(): Promise<void> {
	const empty = await store.init();
	if (empty) await seed(store);
}
