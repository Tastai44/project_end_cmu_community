/**
 * TEMPORARY browser store backing the local DataApi implementation.
 *
 * - Each table is held in memory and persisted as a whole to IndexedDB on every write.
 * - Image files are stored as Blobs in a separate IndexedDB object store.
 * - Other tabs of the same browser are notified through BroadcastChannel and reload.
 *
 * Limitations: data is per-browser and per-profile; there is no cross-device or cross-user sharing.
 * Clearing site data wipes everything (the seed is re-applied on next load).
 */

const DB_NAME = "cmu-explore-temp";
const DB_VERSION = 1;
const TABLES_STORE = "tables";
const FILES_STORE = "files";
const CHANNEL = "cmu-explore-temp-sync";

export type TableName =
	| "users"
	| "posts"
	| "events"
	| "groups"
	| "notifications"
	| "messages"
	| "groupMessages"
	| "messageNotifications"
	| "groupMessageNotifications";

export const TABLE_NAMES: TableName[] = [
	"users",
	"posts",
	"events",
	"groups",
	"notifications",
	"messages",
	"groupMessages",
	"messageNotifications",
	"groupMessageNotifications",
];

type Row = Record<string, unknown>;

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
	return new Promise((resolve, reject) => {
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

function openDb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);
		request.onupgradeneeded = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(TABLES_STORE)) db.createObjectStore(TABLES_STORE);
			if (!db.objectStoreNames.contains(FILES_STORE)) db.createObjectStore(FILES_STORE);
		};
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

export class LocalStore {
	private db!: IDBDatabase;
	private tables = new Map<TableName, Map<string, Row>>();
	private listeners = new Map<TableName, Set<() => void>>();
	private fileListeners = new Set<() => void>();
	private fileUrls = new Map<string, string>();
	private channel: BroadcastChannel | null =
		typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL) : null;

	/** True when the database was empty and needs seeding. */
	async init(): Promise<boolean> {
		this.db = await openDb();
		let empty = true;
		for (const name of TABLE_NAMES) {
			const rows = await this.readTable(name);
			if (rows.size > 0) empty = false;
			this.tables.set(name, rows);
		}
		await this.loadFiles();
		this.channel?.addEventListener("message", (event: MessageEvent<{ table?: TableName; files?: boolean }>) => {
			void this.onRemoteChange(event.data);
		});
		return empty;
	}

	// ---- tables ----

	all<T>(table: TableName): T[] {
		return Array.from(this.table(table).values()).map((row) => structuredClone(row) as T);
	}

	find<T>(table: TableName, id: string): T | undefined {
		const row = this.table(table).get(id);
		return row ? (structuredClone(row) as T) : undefined;
	}

	async put<T extends object>(table: TableName, id: string, value: T): Promise<T> {
		this.table(table).set(id, structuredClone(value) as Row);
		await this.persist(table);
		return structuredClone(value);
	}

	async delete(table: TableName, id: string): Promise<void> {
		if (this.table(table).delete(id)) await this.persist(table);
	}

	/** Write many rows at once (used by seeding). */
	async putMany(table: TableName, rows: [string, object][]): Promise<void> {
		for (const [id, value] of rows) this.table(table).set(id, structuredClone(value) as Row);
		await this.persist(table);
	}

	subscribe(table: TableName, listener: () => void): () => void {
		let set = this.listeners.get(table);
		if (!set) {
			set = new Set();
			this.listeners.set(table, set);
		}
		set.add(listener);
		return () => set?.delete(listener);
	}

	// ---- files ----

	async putFile(name: string, blob: Blob): Promise<void> {
		const tx = this.db.transaction(FILES_STORE, "readwrite");
		tx.objectStore(FILES_STORE).put(blob, name);
		await new Promise<void>((resolve, reject) => {
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
		this.setFileUrl(name, blob);
		this.channel?.postMessage({ files: true });
		this.fileListeners.forEach((listener) => listener());
	}

	/** Called after any file is added or replaced (in this tab or another one). */
	subscribeFiles(listener: () => void): () => void {
		this.fileListeners.add(listener);
		return () => {
			this.fileListeners.delete(listener);
		};
	}

	fileUrlList(): string[] {
		return Array.from(this.fileUrls.values());
	}

	// ---- internals ----

	private table(name: TableName): Map<string, Row> {
		let table = this.tables.get(name);
		if (!table) {
			table = new Map();
			this.tables.set(name, table);
		}
		return table;
	}

	private async readTable(name: TableName): Promise<Map<string, Row>> {
		const tx = this.db.transaction(TABLES_STORE, "readonly");
		const stored = (await requestToPromise(tx.objectStore(TABLES_STORE).get(name))) as [string, Row][] | undefined;
		return new Map(stored ?? []);
	}

	private async persist(name: TableName): Promise<void> {
		const tx = this.db.transaction(TABLES_STORE, "readwrite");
		tx.objectStore(TABLES_STORE).put(Array.from(this.table(name).entries()), name);
		await new Promise<void>((resolve, reject) => {
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
		this.channel?.postMessage({ table: name });
		this.emit(name);
	}

	private emit(name: TableName) {
		this.listeners.get(name)?.forEach((listener) => listener());
	}

	private async onRemoteChange(message: { table?: TableName; files?: boolean }) {
		if (message.table) {
			this.tables.set(message.table, await this.readTable(message.table));
			this.emit(message.table);
		}
		if (message.files) {
			await this.loadFiles();
			this.fileListeners.forEach((listener) => listener());
		}
	}

	private async loadFiles() {
		const tx = this.db.transaction(FILES_STORE, "readonly");
		const store = tx.objectStore(FILES_STORE);
		const [keys, values] = await Promise.all([
			requestToPromise(store.getAllKeys()),
			requestToPromise(store.getAll()),
		]);
		keys.forEach((key, index) => {
			if (!this.fileUrls.has(String(key))) this.setFileUrl(String(key), values[index] as Blob);
		});
	}

	private setFileUrl(name: string, blob: Blob) {
		const previous = this.fileUrls.get(name);
		if (previous) URL.revokeObjectURL(previous.split("#")[0]);
		// The fragment keeps the file name inside the URL (the UI matches images by name);
		// browsers ignore the fragment when loading a blob: URL.
		this.fileUrls.set(name, `${URL.createObjectURL(blob)}#${name}`);
	}
}
