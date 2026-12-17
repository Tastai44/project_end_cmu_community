import { ReactNode } from "react";
import { Box, Paper, Typography } from "@mui/material";

interface PageHeaderProps {
	title: ReactNode;
	subtitle?: ReactNode;
	/** Icon shown in a tinted circle before the title. */
	icon?: ReactNode;
	/** Buttons, search fields or filters at the right (they wrap below the title on small screens). */
	actions?: ReactNode;
	children?: ReactNode;
}

/** Title card at the top of list pages (Events, Groups, Communities, Members, Reports). */
export default function PageHeader({ title, subtitle, icon, actions, children }: PageHeaderProps) {
	return (
		<Paper sx={{ p: 2, mb: 2 }}>
			<Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
				<Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
					{icon && (
						<Box
							aria-hidden
							sx={{
								width: 44,
								height: 44,
								flexShrink: 0,
								borderRadius: "50%",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								bgcolor: "var(--app-primary-soft)",
								color: "primary.main",
							}}
						>
							{icon}
						</Box>
					)}
					<Box sx={{ minWidth: 0 }}>
						<Typography variant="h2" component="h1">
							{title}
						</Typography>
						{subtitle && (
							<Typography variant="body1" color="text.secondary">
								{subtitle}
							</Typography>
						)}
					</Box>
				</Box>
				{actions && <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>{actions}</Box>}
			</Box>
			{children}
		</Paper>
	);
}
