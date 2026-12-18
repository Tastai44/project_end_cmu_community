import { ApiError } from "./client";

/** The frontend's table names, plus "files". The API's SignalR hub uses the same names. */
export type Table =
	| "users"
	| "posts"
	| "events"
	| "groups"
	| "notifications"
	| "messages"
	| "groupMessages"
	| "messageNotifications"
	| "groupMessageNotifications"
	| "files";

interface Watcher {
	tables: Table[];
	refresh: () => Promise<void>;
}

const POLL_INTERVAL_MS = 5000;

/**
 * Keeps `watch*` subscriptions fresh: re-runs their GETs every few seconds while the tab is visible, when the tab
 * becomes visible again, and right after this tab writes to one of their tables.
 */
export class ChangeFeed {
	private watchers = new Set<Watcher>();
	private timer: ReturnType<typeof setInterval> | undefined;

	/** Registers a refresh function; it runs once now. Returns the unsubscribe function. */
	watch(tables: Table[], refresh: () => Promise<void>): () => void {
		const watcher: Watcher = { tables, refresh };
		this.watchers.add(watcher);
		this.start();
		void this.run(watcher);
		return () => {
			this.watchers.delete(watcher);
			if (this.watchers.size === 0) this.stop();
		};
	}

	/** Re-fetches every subscription that reads one of these tables (call after a write). */
	invalidate(...tables: Table[]) {
		for (const watcher of this.watchers) {
			if (watcher.tables.some((table) => tables.includes(table))) void this.run(watcher);
		}
	}

	private refreshAll = () => {
		if (typeof document !== "undefined" && document.hidden) return;
		this.watchers.forEach((watcher) => void this.run(watcher));
	};

	private onVisible = () => {
		if (!document.hidden) this.refreshAll();
	};

	private async run(watcher: Watcher) {
		try {
			await watcher.refresh();
		} catch (error) {
			// Signed out, or the API is briefly unreachable: keep the last result and try again on the next tick.
			if (!(error instanceof ApiError && error.status === 401)) console.error(error);
		}
	}

	private start() {
		if (this.timer !== undefined) return;
		this.timer = setInterval(this.refreshAll, POLL_INTERVAL_MS);
		document.addEventListener("visibilitychange", this.onVisible);
	}

	private stop() {
		clearInterval(this.timer);
		this.timer = undefined;
		document.removeEventListener("visibilitychange", this.onVisible);
	}
}
