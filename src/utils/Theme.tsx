import { createTheme, PaletteMode, Theme } from "@mui/material";

/**
 * App design tokens. Facebook-style layout and neutrals, CMU purple as the brand color.
 *
 * Every color used by components comes from here, either through MUI palette paths in `sx`
 * (e.g. "text.secondary") or through the CSS variables emitted below (e.g. "var(--app-surface)"),
 * which also work in plain `style={{}}` props. Both switch automatically between light and dark.
 */

declare module "@mui/material/styles" {
	interface Palette {
		surface: { main: string; hover: string; strong: string };
		primarySoft: string;
	}
	interface PaletteOptions {
		surface?: { main: string; hover: string; strong: string };
		primarySoft?: string;
	}
}

const tokens = {
	light: {
		primary: "#8E51E2",
		primaryDark: "#7639C9",
		primarySoft: "#F1E8FD",
		background: "#F0F2F5",
		paper: "#FFFFFF",
		text: "#050505",
		textSecondary: "#65676B",
		divider: "#CED0D4",
		surface: "#F0F2F5",
		surfaceHover: "#F2F2F2",
		surfaceStrong: "#E4E6EB",
		shadow: "0 1px 2px rgba(0, 0, 0, 0.2)",
		menuShadow: "0 12px 28px 0 rgba(0, 0, 0, 0.2), 0 2px 4px 0 rgba(0, 0, 0, 0.1)",
	},
	dark: {
		primary: "#A97BF0",
		primaryDark: "#9663E6",
		primarySoft: "#33264A",
		background: "#18191A",
		paper: "#242526",
		text: "#E4E6EB",
		textSecondary: "#B0B3B8",
		divider: "#3E4042",
		surface: "#3A3B3C",
		surfaceHover: "#3A3B3C",
		surfaceStrong: "#4E4F50",
		shadow: "0 1px 2px rgba(0, 0, 0, 0.4)",
		menuShadow: "0 12px 28px 0 rgba(0, 0, 0, 0.5), 0 2px 4px 0 rgba(0, 0, 0, 0.3)",
	},
} as const;

const fontFamily =
	'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"';

export function buildTheme(mode: PaletteMode): Theme {
	const t = tokens[mode];
	return createTheme({
		palette: {
			mode,
			primary: { main: t.primary, dark: t.primaryDark, contrastText: "#FFFFFF" },
			secondary: { main: t.textSecondary },
			background: { default: t.background, paper: t.paper },
			text: { primary: t.text, secondary: t.textSecondary },
			divider: t.divider,
			surface: { main: t.surface, hover: t.surfaceHover, strong: t.surfaceStrong },
			primarySoft: t.primarySoft,
			action: { hover: mode === "light" ? "rgba(0, 0, 0, 0.05)" : "rgba(255, 255, 255, 0.08)" },
		},
		shape: { borderRadius: 8 },
		typography: {
			fontFamily,
			allVariants: { fontFamily, textTransform: "none" },
			button: { fontWeight: 600, textTransform: "none" },
		},
		breakpoints: {
			values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
		},
		components: {
			MuiCssBaseline: {
				styleOverrides: {
					":root": {
						"--app-primary": t.primary,
						"--app-primary-dark": t.primaryDark,
						"--app-primary-soft": t.primarySoft,
						"--app-bg": t.background,
						"--app-paper": t.paper,
						"--app-text": t.text,
						"--app-text-secondary": t.textSecondary,
						"--app-divider": t.divider,
						"--app-surface": t.surface,
						"--app-surface-hover": t.surfaceHover,
						"--app-surface-strong": t.surfaceStrong,
						"--app-shadow": t.shadow,
						colorScheme: mode,
					},
					body: { backgroundColor: t.background, color: t.text },
					a: { color: "inherit", textDecoration: "none" },
					"*::-webkit-scrollbar": { width: 8, height: 8 },
					"*::-webkit-scrollbar-thumb": { backgroundColor: t.surfaceStrong, borderRadius: 8 },
				},
			},
			MuiPaper: {
				styleOverrides: {
					root: { backgroundImage: "none" },
					rounded: { borderRadius: 8 },
					elevation1: { boxShadow: t.shadow },
				},
			},
			MuiAppBar: {
				defaultProps: { elevation: 0 },
				styleOverrides: {
					root: {
						backgroundColor: t.paper,
						color: t.text,
						boxShadow: mode === "light" ? "0 1px 2px rgba(0, 0, 0, 0.1)" : `0 1px 0 ${t.divider}`,
					},
				},
			},
			MuiMenu: {
				styleOverrides: { paper: { boxShadow: t.menuShadow, borderRadius: 8 } },
			},
			MuiPopover: {
				styleOverrides: { paper: { boxShadow: t.menuShadow } },
			},
			MuiButton: {
				defaultProps: { disableElevation: true },
				styleOverrides: {
					root: {
						borderRadius: 6,
						"&:focus": { outline: "none" },
						"&:active": { boxShadow: "none" },
					},
				},
			},
			MuiIconButton: {
				styleOverrides: {
					root: { border: "0px", "&:focus": { outline: "none" }, "&:active": { boxShadow: "none" } },
				},
			},
			MuiCircularProgress: {
				styleOverrides: {
					root: { border: "0px", "&:focus": { outline: "none" }, "&:active": { boxShadow: "none" } },
				},
			},
			MuiDivider: {
				styleOverrides: { root: { borderColor: t.divider } },
			},
			MuiOutlinedInput: {
				styleOverrides: { root: { borderRadius: 6 } },
			},
			MuiListItemButton: {
				styleOverrides: { root: { borderRadius: 8 } },
			},
			MuiTooltip: {
				styleOverrides: { tooltip: { fontSize: 12 } },
			},
		},
	});
}

/**
 * Light theme instance. Kept for the many components that read `themeApp.breakpoints`
 * (breakpoints are identical in both modes). Don't read colors from it; use tokens instead.
 */
export const themeApp = buildTheme("light");
