/** Client-generated id (20 hex characters), for code that needs an id before the create call resolves. */
export const newId = (): string =>
	typeof crypto !== "undefined" && "randomUUID" in crypto
		? crypto.randomUUID().replace(/-/g, "").slice(0, 20)
		: Math.random().toString(36).slice(2) + Date.now().toString(36);
