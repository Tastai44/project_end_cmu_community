import { ApiError } from "./client";
import { PushSource } from "./liveUpdates";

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
	/** a refresh is in flight */
	running: boolean;
	/** another refresh was asked for meanwhile; run it when the current one ends (keeps results in order) */
	again: boolean;
}

/** Polling interval while live updates are not connected. */
const POLL_INTERVAL_MS = 5000;
/** Safety-net polling while live updates are connected (in case an event was missed). */
const PUSH_FALLBACK_INTERVAL_MS = 60000;
/** Keep the connection this long after the last subscription ends (React re-subscribes on re-render and navigation). */
const IDLE_STOP_MS = 10000;

/**
 * Keeps `watch*` subscriptions fresh. With a push source (the API's SignalR hub), a subscription re-runs its GET when
 * the server says one of its tables changed; while push is down it polls every few seconds instead. It also refreshes
 * when the tab becomes visible again, when push (re)connects, and right after this tab writes to one of its tables.
 * Nothing is fetched while the tab is hidden.
 */
export class ChangeFeed {
	private watchers = new Set<Watcher>();
	private timer: ReturnType<typeof setInterval> | undefined;
	private pushConnected = false;
	private started = false;
	private stopTimer: ReturnType<typeof setTimeout> | undefined;

	constructor(private readonly push?: PushSource) {}

	/** Registers a refresh function; it runs once now. Returns the unsubscribe function. */
	watch(tables: Table[], refresh: () => Promise<void>): () => void {
		const watcher: Watcher = { tables, refresh, running: false, again: false };
		this.watchers.add(watcher);
		this.start();
		void this.run(watcher);
		return () => {
			this.watchers.delete(watcher);
			if (this.watchers.size === 0) {
				clearTimeout(this.stopTimer);
				this.stopTimer = setTimeout(() => {
					if (this.watchers.size === 0) this.stop();
				}, IDLE_STOP_MS);
			}
		};
	}

	/** Re-fetches every subscription that reads one of these tables (after a write here, or a push from the server). */
	invalidate(...tables: string[]) {
		for (const watcher of this.watchers) {
			if (watcher.tables.some((table) => tables.includes(table))) void this.run(watcher);
		}
	}

	/** Whether the server pushes changes right now (otherwise the feed polls). */
	get live() {
		return this.pushConnected;
	}

	private hidden = () => typeof document !== "undefined" && document.hidden;

	private refreshAll = () => {
		if (this.hidden()) return;
		this.watchers.forEach((watcher) => void this.run(watcher));
	};

	private onVisible = () => {
		if (!document.hidden) this.refreshAll();
	};

	private onPushed = (tables: string[]) => {
		// A hidden tab catches up with refreshAll when it becomes visible.
		if (!this.hidden()) this.invalidate(...tables);
	};

	private onPushConnected = (connected: boolean) => {
		const changed = connected !== this.pushConnected;
		this.pushConnected = connected;
		if (changed) this.schedule();
		// Changes made while disconnected weren't pushed: catch up.
		if (connected) this.refreshAll();
	};

	private async run(watcher: Watcher) {
		if (watcher.running) {
			watcher.again = true;
			return;
		}
		watcher.running = true;
		try {
			do {
				watcher.again = false;
				try {
					await watcher.refresh();
				} catch (error) {
					// Signed out, or the API is briefly unreachable: keep the last result and try again later.
					if (!(error instanceof ApiError && error.status === 401)) console.error(error);
				}
			} while (watcher.again && this.watchers.has(watcher));
		} finally {
			watcher.running = false;
		}
	}

	private schedule() {
		clearInterval(this.timer);
		this.timer = this.started
			? setInterval(this.refreshAll, this.pushConnected ? PUSH_FALLBACK_INTERVAL_MS : POLL_INTERVAL_MS)
			: undefined;
	}

	private start() {
		clearTimeout(this.stopTimer);
		if (this.started) return;
		this.started = true;
		this.schedule();
		document.addEventListener("visibilitychange", this.onVisible);
		this.push?.start(this.onPushed, this.onPushConnected);
	}

	private stop() {
		this.started = false;
		this.pushConnected = false;
		this.schedule();
		document.removeEventListener("visibilitychange", this.onVisible);
		this.push?.stop();
	}
}
