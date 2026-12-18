/** True when this browser writes dates day-first (e.g. en-GB, th), as `toLocaleString()` did when records were saved. */
const DAY_FIRST = new Date(2000, 11, 31).toLocaleDateString().startsWith("31");

/**
 * Parses ISO strings and the locale strings older records were saved with (`toLocaleString()`).
 * Slash dates ("17/12/2026, 14:32:24" or "12/17/2026, 2:32:24 PM") are read in this browser's
 * day/month order, since the local store wrote them with the same locale.
 */
export function parseDate(value: string): Date | null {
	if (!value) return null;
	const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?/);
	if (!match) {
		const native = new Date(value);
		return Number.isNaN(native.getTime()) ? null : native;
	}
	const [, first, secondPart, year, hourText, minute, second = "0", meridiem] = match;
	const [day, month] = DAY_FIRST ? [first, secondPart] : [secondPart, first];
	let hour = Number(hourText);
	if (meridiem) hour = (hour % 12) + (meridiem.toLowerCase() === "pm" ? 12 : 0);
	const date = new Date(Number(year), Number(month) - 1, Number(day), hour, Number(minute), Number(second));
	return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Facebook-style short time labels: "Just now", "5m", "3h", "Yesterday at 3:20 PM", "Dec 14", "Dec 14, 2025".
 *
 * Posts store an ISO `dateCreated` plus a locale `createAt` string; comments only have the locale string.
 * Pass whatever you have: the ISO value is preferred, and a string that can't be parsed is shown as is.
 */
export function timeLabel(iso?: string, fallback?: string): { short: string; full: string } {
	const source = iso || fallback || "";
	const date = parseDate(source);
	if (!date) return { short: fallback ?? "", full: fallback ?? "" };

	const full = date.toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" });
	const seconds = Math.round((Date.now() - date.getTime()) / 1000);
	const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

	if (seconds < 60) return { short: "Just now", full };
	if (seconds < 3600) return { short: `${Math.floor(seconds / 60)}m`, full };
	if (seconds < 86400) return { short: `${Math.floor(seconds / 3600)}h`, full };

	const yesterday = new Date();
	yesterday.setDate(yesterday.getDate() - 1);
	if (date.toDateString() === yesterday.toDateString()) return { short: `Yesterday at ${time}`, full };

	const sameYear = date.getFullYear() === new Date().getFullYear();
	const day = date.toLocaleDateString(undefined, sameYear ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" });
	return { short: seconds < 7 * 86400 ? `${day} at ${time}` : day, full };
}
