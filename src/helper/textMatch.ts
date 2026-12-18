/** Case-insensitive "does `text` contain `query`" used by every search box. Empty query matches everything. */
export const containsText = (text: string | undefined | null, query: string) =>
	(text ?? "").toLowerCase().includes(query.trim().toLowerCase());

/** Route to a hashtag page. Hashtags are stored with "#", which must be encoded or it becomes a URL fragment. */
export const hashtagPath = (tag: string) => `/hashtag/${encodeURIComponent(tag)}`;
