import { Box, CircularProgress, Paper, Skeleton } from "@mui/material";

/** Placeholder with the shape of a post card. */
export function PostSkeleton({ withImage = true }: { withImage?: boolean }) {
	return (
		<Paper sx={{ p: 2 }} aria-hidden>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
				<Skeleton variant="circular" width={40} height={40} />
				<Box sx={{ flex: 1 }}>
					<Skeleton width="40%" height={18} />
					<Skeleton width="25%" height={14} />
				</Box>
			</Box>
			<Skeleton width="90%" />
			<Skeleton width="70%" />
			{withImage && <Skeleton variant="rounded" height={240} sx={{ mt: 1.5 }} />}
			<Box sx={{ display: "flex", gap: 2, mt: 2 }}>
				<Skeleton variant="rounded" height={32} sx={{ flex: 1 }} />
				<Skeleton variant="rounded" height={32} sx={{ flex: 1 }} />
				<Skeleton variant="rounded" height={32} sx={{ flex: 1 }} />
			</Box>
		</Paper>
	);
}

/** A loading feed. */
export function PostListSkeleton({ count = 3 }: { count?: number }) {
	return (
		<Box role="status" aria-label="Loading posts" sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
			{Array.from({ length: count }, (_, i) => (
				<PostSkeleton key={i} withImage={i % 2 === 0} />
			))}
		</Box>
	);
}

/** Rows of avatar + text, for people, groups, topics and notifications. */
export function ListSkeleton({ rows = 5, avatar = "circular" }: { rows?: number; avatar?: "circular" | "rounded" }) {
	return (
		<Box role="status" aria-label="Loading" sx={{ display: "flex", flexDirection: "column", gap: 1.5, py: 1 }}>
			{Array.from({ length: rows }, (_, i) => (
				<Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 1 }}>
					<Skeleton variant={avatar} width={40} height={40} sx={{ flexShrink: 0 }} />
					<Box sx={{ flex: 1 }}>
						<Skeleton width={`${60 - (i % 3) * 12}%`} height={18} />
						<Skeleton width="30%" height={14} />
					</Box>
				</Box>
			))}
		</Box>
	);
}

/** Grid of cover + title cards, for events and members. */
export function CardGridSkeleton({ count = 6, minWidth = 220 }: { count?: number; minWidth?: number }) {
	return (
		<Box
			role="status"
			aria-label="Loading"
			sx={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))`, gap: 2 }}
		>
			{Array.from({ length: count }, (_, i) => (
				<Paper key={i} sx={{ overflow: "hidden" }} aria-hidden>
					<Skeleton variant="rectangular" height={120} />
					<Box sx={{ p: 1.5 }}>
						<Skeleton width="70%" height={20} />
						<Skeleton width="45%" height={14} />
						<Skeleton variant="rounded" height={32} sx={{ mt: 1 }} />
					</Box>
				</Paper>
			))}
		</Box>
	);
}

/** Centered spinner for a whole page or route that has nothing to show yet (non-blocking). */
export function PageLoader({ label = "Loading", fullScreen }: { label?: string; fullScreen?: boolean }) {
	return (
		<Box role="status" aria-label={label} sx={{ minHeight: fullScreen ? "100vh" : "50vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
			<CircularProgress />
		</Box>
	);
}
