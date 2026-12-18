import { ReactNode } from "react";
import { Box } from "@mui/material";
import Navigation from "../Navigation";
import ProtectedRoute from "../../utils/ProtectedRoute";
import { BOTTOM_NAV_HEIGHT, TOP_BAR_HEIGHT } from "../../utils/Theme";

/** Protected page with the top bar (and the bottom bar below md); content sits between them. */
export function AppShell({ children }: { children: ReactNode }) {
	return (
		<ProtectedRoute>
			<Box
				component="a"
				href="#main-content"
				sx={{
					position: "fixed",
					top: 8,
					left: 8,
					zIndex: (theme) => theme.zIndex.tooltip + 1,
					px: 2,
					py: 1,
					borderRadius: 2,
					bgcolor: "primary.main",
					color: "primary.contrastText",
					fontWeight: 700,
					textDecoration: "none",
					transform: "translateY(-200%)",
					"&:focus": { transform: "none" },
				}}
			>
				Skip to main content
			</Box>
			<Navigation />
			<Box
				component="main"
				id="main-content"
				tabIndex={-1}
				sx={{
					outline: "none",
					pt: `${TOP_BAR_HEIGHT}px`,
					pb: { xs: `calc(${BOTTOM_NAV_HEIGHT}px + env(safe-area-inset-bottom))`, md: 0 },
					minHeight: "100vh",
				}}
			>
				{children}
			</Box>
		</ProtectedRoute>
	);
}

/** Centered page content with Facebook-like gutters, for list pages (members, events, reports). */
export function PageContainer({ children, maxWidth = 1200 }: { children: ReactNode; maxWidth?: number }) {
	return (
		<Box sx={{ maxWidth, mx: "auto", px: { xs: 1, sm: 2, md: 3 }, py: 2, display: "flex", justifyContent: "center" }}>
			{children}
		</Box>
	);
}

interface FeedLayoutProps {
	left: ReactNode;
	right: ReactNode;
	children: ReactNode;
	/** Max width of the center column (Facebook's feed is 680px). */
	centerWidth?: number;
}

const sidebarSx = {
	position: "sticky",
	top: TOP_BAR_HEIGHT,
	height: `calc(100vh - ${TOP_BAR_HEIGHT}px)`,
	overflowY: "auto",
	flexShrink: 0,
	py: 2,
	scrollbarWidth: "thin",
} as const;

/**
 * Facebook-style three-column layout: shortcuts on the left (lg+), feed in the middle,
 * contacts on the right (md+). Side columns are sticky and scroll on their own.
 */
export function FeedLayout({ left, right, children, centerWidth = 680 }: FeedLayoutProps) {
	return (
		<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: { md: 2, lg: 4 } }}>
			<Box component="aside" aria-label="Shortcuts" sx={{ ...sidebarSx, display: { xs: "none", lg: "block" }, width: 300, pl: 1 }}>
				{left}
			</Box>
			<Box sx={{ flex: "1 1 auto", minWidth: 0, display: "flex", justifyContent: "center", py: 2, px: { xs: 0.5, sm: 2, md: 0 } }}>
				<Box sx={{ width: "100%", maxWidth: centerWidth }}>{children}</Box>
			</Box>
			<Box component="aside" aria-label="Events, people and contacts" sx={{ ...sidebarSx, display: { xs: "none", md: "block" }, width: { md: 280, lg: 300 }, pr: 1 }}>
				{right}
			</Box>
		</Box>
	);
}
