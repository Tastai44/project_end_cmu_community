import { ReactNode } from "react";
import { Box } from "@mui/material";
import Navigation from "../Navigation";
import ProtectedRoute from "../../utils/ProtectedRoute";

/** Height of the fixed top bar (Navigation). */
const TOP_BAR_HEIGHT = 56;

/** Protected page with the top bar; content starts below it. */
export function AppShell({ children }: { children: ReactNode }) {
	return (
		<ProtectedRoute>
			<Navigation />
			<Box component="main" sx={{ pt: `${TOP_BAR_HEIGHT}px`, minHeight: "100vh" }}>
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
			<Box component="aside" sx={{ ...sidebarSx, display: { xs: "none", lg: "block" }, width: 300, pl: 1 }}>
				{left}
			</Box>
			<Box sx={{ flex: "1 1 auto", minWidth: 0, display: "flex", justifyContent: "center", py: 2, px: { xs: 0.5, sm: 2, md: 0 } }}>
				<Box sx={{ width: "100%", maxWidth: centerWidth }}>{children}</Box>
			</Box>
			<Box component="aside" sx={{ ...sidebarSx, display: { xs: "none", md: "block" }, width: { md: 280, lg: 300 }, pr: 1 }}>
				{right}
			</Box>
		</Box>
	);
}
