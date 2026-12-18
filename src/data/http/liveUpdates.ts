import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from "@microsoft/signalr";
import { AccessTokenProvider } from "./client";

/** Pushes "these tables changed" to the ChangeFeed. */
export interface PushSource {
	start(onChanged: (tables: string[]) => void, onConnected: (connected: boolean) => void): void;
	stop(): void;
}

/** How long to wait before trying again when the hub refuses or drops the connection for good (e.g. signed out). */
const RETRY_MS = 15000;

/**
 * The API's SignalR hub (`/api/hubs/changes`): after every write the server sends `changed(tables)` with the
 * frontend's table names. Reconnects by itself; while it is down the ChangeFeed polls.
 */
export function createSignalRSource(hubUrl: string, accessToken: AccessTokenProvider): PushSource {
	let connection: HubConnection | undefined;
	let retryTimer: ReturnType<typeof setTimeout> | undefined;
	let running = false;

	const connect = (onConnected: (connected: boolean) => void) => {
		if (!running || !connection || connection.state !== HubConnectionState.Disconnected) return;
		connection.start().then(
			() => onConnected(true),
			() => {
				// Not signed in yet, or the API is unreachable: polling covers it; try again later.
				onConnected(false);
				if (running) retryTimer = setTimeout(() => connect(onConnected), RETRY_MS);
			}
		);
	};

	return {
		start(onChanged, onConnected) {
			if (running) return;
			running = true;
			connection = new HubConnectionBuilder()
				// Browsers send the token as ?access_token= on the hub path (WebSockets can't send headers).
				.withUrl(hubUrl, { accessTokenFactory: async () => (await accessToken()) ?? "" })
				.withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
				.configureLogging(LogLevel.None)
				.build();
			connection.on("changed", (tables: string[]) => onChanged(tables));
			connection.onreconnecting(() => onConnected(false));
			connection.onreconnected(() => onConnected(true));
			connection.onclose(() => {
				onConnected(false);
				if (running) retryTimer = setTimeout(() => connect(onConnected), RETRY_MS);
			});
			connect(onConnected);
		},
		stop() {
			running = false;
			clearTimeout(retryTimer);
			const closing = connection;
			connection = undefined;
			void closing?.stop();
		},
	};
}
