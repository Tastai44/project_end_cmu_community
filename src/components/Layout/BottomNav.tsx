import { BottomNavigation, BottomNavigationAction, Paper } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { NavLink, useLocation } from "react-router-dom";
import { mainNavItems, NavItem } from "./navItems";
import { BOTTOM_NAV_HEIGHT } from "../../utils/Theme";

/** The destinations that fit in the bar; the rest are in the Menu drawer. */
const BAR_KEYS: NavItem["key"][] = ["home", "friends", "groups", "events"];

interface BottomNavProps {
	uid?: string;
	menuOpen: boolean;
	onOpenMenu: () => void;
}

function isActive(item: NavItem, pathname: string) {
	if (item.end) return pathname === item.to;
	// "/friends/<uid>" is active for any profile's friends list; other items match their path prefix.
	const base = item.key === "friends" ? "/friends/" : item.to;
	return pathname.startsWith(base);
}

/** Mobile/tablet navigation fixed to the bottom of the screen (below md). */
export default function BottomNav({ uid, menuOpen, onOpenMenu }: BottomNavProps) {
	const { pathname } = useLocation();
	const items = mainNavItems(uid, false).filter((item) => BAR_KEYS.includes(item.key));
	const current = menuOpen ? "menu" : items.find((item) => isActive(item, pathname))?.key ?? false;

	return (
		<Paper
			component="nav"
			aria-label="Main"
			square
			sx={{
				display: { xs: "block", md: "none" },
				position: "fixed",
				left: 0,
				right: 0,
				bottom: 0,
				zIndex: (theme) => theme.zIndex.appBar,
				borderTop: "1px solid var(--app-divider)",
				boxShadow: "none",
				pb: "env(safe-area-inset-bottom)",
			}}
		>
			<BottomNavigation
				value={current}
				showLabels
				sx={{
					height: BOTTOM_NAV_HEIGHT,
					bgcolor: "background.paper",
					"& .MuiBottomNavigationAction-root": { minWidth: 0, color: "text.secondary", px: 0.5 },
					"& .Mui-selected": { color: "primary.main" },
					"& .MuiBottomNavigationAction-label": { fontSize: 12, "&.Mui-selected": { fontSize: 12, fontWeight: 600 } },
				}}
			>
				{items.map((item) => {
					const Icon = current === item.key ? item.activeIcon : item.icon;
					return (
						<BottomNavigationAction
							key={item.key}
							value={item.key}
							label={item.label}
							icon={<Icon />}
							component={NavLink}
							to={item.to}
							end={item.end}
						/>
					);
				})}
				<BottomNavigationAction value="menu" label="Menu" icon={<MenuIcon />} onClick={onOpenMenu} aria-haspopup="dialog" />
			</BottomNavigation>
		</Paper>
	);
}
