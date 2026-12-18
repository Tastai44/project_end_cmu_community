import { Listener, Unsubscribe } from "../api";
import { ApiClient, seg } from "./client";
import { ChangeFeed, Table } from "./changeFeed";

type Query = Record<string, string | number | boolean | undefined>;

export interface ReadConfig<F> {
	/** Collection path, e.g. "/posts" */
	path: string;
	/** Path for one item; defaults to `${path}/{id}` */
	itemPath?: (id: string) => string;
	/** Tables whose changes should re-run this resource's watchers */
	tables: Table[];
	/** Filter to query string; `null` means "no request: the answer is empty" */
	query?: (filter: F) => Query | null;
}

interface SharedPoll {
	listeners: Set<Listener<unknown>>;
	/** JSON of the last result; undefined until the first load finishes */
	json?: string;
	value?: unknown;
	stop: () => void;
}

/** list/get/watch/watchOne over GET routes. `watch*` listeners fire once, then only when the result changes. */
export function readResource<T, F>(client: ApiClient, feed: ChangeFeed, config: ReadConfig<F>) {
	const itemPath = config.itemPath ?? ((id: string) => `${config.path}/${seg(id)}`);

	const list = async (filter?: F): Promise<T[]> => {
		const query = filter === undefined || !config.query ? {} : config.query(filter);
		if (query === null) return [];
		return client.get<T[]>(config.path, query);
	};

	const get = (id: string): Promise<T | undefined> =>
		id ? client.find<T>(itemPath(id)) : Promise.resolve(undefined);

	/**
	 * Subscriptions to the same request share one poll: components that watch the same list (e.g. every image
	 * watching /files) cost one GET per refresh, not one each. A late subscriber gets the last result at once.
	 */
	const shared = new Map<string, SharedPoll>();

	const subscribe = <R>(key: string, load: () => Promise<R>, listener: Listener<R>): Unsubscribe => {
		const fire = listener as Listener<unknown>;
		let poll = shared.get(key);
		if (poll) {
			const existing = poll;
			if (existing.json !== undefined) {
				setTimeout(() => {
					if (existing.listeners.has(fire)) fire(existing.value);
				}, 0);
			}
		} else {
			const created: SharedPoll = { listeners: new Set(), stop: () => undefined };
			shared.set(key, created);
			created.stop = feed.watch(config.tables, async () => {
				const value = await load();
				const json = JSON.stringify(value ?? null);
				if (json === created.json) return;
				created.json = json;
				created.value = value;
				created.listeners.forEach((l) => l(value));
			});
			poll = created;
		}
		poll.listeners.add(fire);
		const owner = poll;
		return () => {
			owner.listeners.delete(fire);
			if (owner.listeners.size === 0 && shared.get(key) === owner) {
				shared.delete(key);
				owner.stop();
			}
		};
	};

	return {
		list,
		get,
		watch: (filter: F, listener: Listener<T[]>) =>
			subscribe(`list:${JSON.stringify(filter ?? null)}`, () => list(filter), listener),
		watchOne: (id: string, listener: Listener<T | undefined>) => subscribe(`one:${id}`, () => get(id), listener),
	};
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * The editable fields of `patch` whose value differs from `current`. The UI often sends whole documents to
 * `update`; the API accepts only editable fields and refuses edits by non-owners, so unchanged fields aren't sent.
 */
export function changedFields<T extends object>(patch: Partial<T>, current: T, fields: (keyof T)[]): Partial<T> {
	const changes: Partial<T> = {};
	for (const field of fields) {
		if (field in patch && patch[field] !== undefined && !same(patch[field], current[field])) changes[field] = patch[field];
	}
	return changes;
}

/** Entries of `current` missing from `next` (compared by `key`, counting duplicates). */
export function removedEntries<E>(current: E[] | undefined, next: E[] | undefined, key: (entry: E) => string): E[] {
	const remaining = new Map<string, number>();
	for (const entry of next ?? []) remaining.set(key(entry), (remaining.get(key(entry)) ?? 0) + 1);
	const removed: E[] = [];
	for (const entry of current ?? []) {
		const count = remaining.get(key(entry)) ?? 0;
		if (count > 0) remaining.set(key(entry), count - 1);
		else removed.push(entry);
	}
	return removed;
}

/** Entries of `next` missing from `current`. */
export const addedEntries = <E>(current: E[] | undefined, next: E[] | undefined, key: (entry: E) => string): E[] =>
	removedEntries(next, current, key);
