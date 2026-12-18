/** Browser tab title for a route, so tabs, history and screen readers can tell pages apart. */
const TITLES: [RegExp, string][] = [
	[/^\/$/, "Home"],
	[/^\/login/, "Log in"],
	[/^\/reset-password/, "Reset password"],
	[/^\/hashtag\//, "Community"],
	[/^\/topics/, "Communities"],
	[/^\/groups/, "Groups"],
	[/^\/groupDetail\//, "Group"],
	[/^\/saved/, "Saved"],
	[/^\/memories/, "Memories"],
	[/^\/notifications/, "Notifications"],
	[/^\/messages/, "Messages"],
	[/^\/search/, "Search"],
	[/^\/settings/, "Settings"],
	[/^\/members/, "People you may know"],
	[/^\/eventsDetail\//, "Event"],
	[/^\/events/, "Events"],
	[/^\/report/, "Reports"],
	[/^\/profileBlog\//, "Profile"],
	[/^\/aboutMe\//, "About"],
	[/^\/friends\//, "Friends"],
	[/^\/collections\//, "Collections"],
];

export const APP_NAME = "CMU Explore";

export function pageTitle(pathname: string, search = ""): string {
	let title = TITLES.find(([re]) => re.test(pathname))?.[1];
	if (title === "Community") title = `#${decodeURIComponent(pathname.split("/")[2] ?? "").replace(/^#/, "")}`;
	if (title === "Search") {
		const q = new URLSearchParams(search).get("q");
		if (q) title = `Search: ${q}`;
	}
	return title ? `${title} | ${APP_NAME}` : APP_NAME;
}
