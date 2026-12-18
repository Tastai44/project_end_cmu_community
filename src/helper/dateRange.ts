export type DateRange = "all" | "today" | "week" | "month";

export const DATE_RANGES: { key: DateRange; label: string }[] = [
	{ key: "all", label: "All" },
	{ key: "today", label: "Today" },
	{ key: "week", label: "This week" },
	{ key: "month", label: "This month" },
];

/** First and last day (inclusive, local midnight) of the chosen period; weeks start on Monday. Null for "all". */
export function rangeBounds(range: DateRange): [Date, Date] | null {
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	if (range === "today") return [today, today];
	if (range === "week") {
		const monday = new Date(today);
		monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
		const sunday = new Date(monday);
		sunday.setDate(monday.getDate() + 6);
		return [monday, sunday];
	}
	if (range === "month") return [new Date(today.getFullYear(), today.getMonth(), 1), new Date(today.getFullYear(), today.getMonth() + 1, 0)];
	return null;
}

/** True when `date` falls on one of the days in `bounds` (null bounds = any date). */
export function inRange(date: Date | null, bounds: [Date, Date] | null): boolean {
	if (!bounds) return true;
	if (!date) return false;
	const day = new Date(date);
	day.setHours(0, 0, 0, 0);
	return day >= bounds[0] && day <= bounds[1];
}
