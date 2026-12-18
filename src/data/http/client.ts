/**
 * Small fetch wrapper for the CMU Explore API (VITE_API_URL, e.g. http://localhost:8080/api).
 * Adds the bearer token, sends and reads JSON, and turns RFC 7807 problem details into ApiError.
 */

/** Supplies the signed-in user's access token (set by AuthProvider; null when signed out). */
export type AccessTokenProvider = () => Promise<string | null>;

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string,
		readonly problem?: { title?: string; detail?: string; errors?: Record<string, string[]> }
	) {
		super(message);
		this.name = "ApiError";
	}
}

type QueryValue = string | number | boolean | undefined | null;

export interface RequestOptions {
	query?: Record<string, QueryValue>;
	/** JSON body */
	body?: unknown;
	/** multipart body (overrides `body`) */
	form?: FormData;
}

export class ApiClient {
	private tokenProvider: AccessTokenProvider = async () => null;

	constructor(readonly baseUrl: string) {}

	/** The current access token (null when signed out). */
	accessToken(): Promise<string | null> {
		return this.tokenProvider();
	}

	setAccessTokenProvider(provider: AccessTokenProvider) {
		this.tokenProvider = provider;
	}

	url(path: string, query?: Record<string, QueryValue>): string {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(query ?? {})) {
			if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
		}
		const search = params.toString();
		return `${this.baseUrl}${path}${search ? `?${search}` : ""}`;
	}

	async request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
		const headers: Record<string, string> = { Accept: "application/json" };
		const token = await this.tokenProvider();
		if (token) headers.Authorization = `Bearer ${token}`;
		let body: BodyInit | undefined;
		if (options.form) {
			body = options.form;
		} else if (options.body !== undefined) {
			headers["Content-Type"] = "application/json";
			body = JSON.stringify(options.body);
		}

		const response = await fetch(this.url(path, options.query), { method, headers, body });
		if (response.status === 204) return undefined as T;
		const text = await response.text();
		const json = text ? JSON.parse(text) : undefined;
		if (!response.ok) {
			const detail = json?.detail ?? json?.title ?? response.statusText;
			throw new ApiError(response.status, `${method} ${path} failed (${response.status}): ${detail}`, json);
		}
		return json as T;
	}

	get<T>(path: string, query?: Record<string, QueryValue>) {
		return this.request<T>("GET", path, { query });
	}

	/** GET that resolves `undefined` on 404, as `DataApi.get` requires. */
	async find<T>(path: string): Promise<T | undefined> {
		try {
			return await this.request<T>("GET", path);
		} catch (error) {
			if (error instanceof ApiError && error.status === 404) return undefined;
			throw error;
		}
	}
}

/** Encodes one path segment (an id or a file name). */
export const seg = (value: string) => encodeURIComponent(value);
