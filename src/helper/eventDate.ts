/** Parses an event's calendar date ("YYYY-MM-DD", or an older "M/D/YYYY") as a local date. */
export function eventDate(value: string): Date | null {
	const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(value);
	if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
	const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(value);
	if (us) return new Date(Number(us[3]), Number(us[1]) - 1, Number(us[2]));
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** True when the event runs at any point between `from` and `to` (inclusive, by calendar day). */
export function eventOverlaps(startDate: string, endDate: string, from: Date, to: Date): boolean {
	const start = eventDate(startDate);
	const end = eventDate(endDate) ?? start;
	if (!start || !end) return false;
	return start <= to && end >= from;
}

/** Today's date as "YYYY-MM-DD" in the user's own time zone (toISOString would give the UTC date). */
export function localDateInput(date = new Date()): string {
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
