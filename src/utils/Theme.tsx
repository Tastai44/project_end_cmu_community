import { createTheme, PaletteMode, Theme } from "@mui/material";

/**
 * App design tokens. Facebook-style layout and neutrals, CMU purple as the brand color.
 *
 * Every color used by components comes from here, either through MUI palette paths in `sx`
 * (e.g. "text.secondary") or through the CSS variables emitted below (e.g. "var(--app-surface)"),
 * which also work in plain `style={{}}` props. Both switch automatically between light and dark.
 *
 * Scales (use these instead of ad-hoc numbers):
 * - Type: h1 page hero, h2 page title, h3 section title, h4 card title, h5/h6 small headings,
 *   subtitle1 names and emphasized rows, body1 content, body2 secondary content, caption meta.
 * - Spacing: MUI's 8px grid (`p: 2` = 16px). Cards use `p: 2`, gaps between cards `2`.
 * - Radius: `radius.card` for cards/dialogs, `radius.control` for buttons/inputs, `radius.pill` for chips and search fields.
 * - Shadow: `var(--app-shadow)` for cards, `var(--app-shadow-menu)` for menus, popovers and floating windows.
 */

declare module "@mui/material/styles" {
	interface Palette {
		surface: { main: string; hover: string; strong: string };
		primarySoft: string;
		/** Text on a primary-colored fill. Dark mode uses dark text: white on the light purple is only 3.1:1. */
		onPrimary: string;
		/** Purple for text on --app-primary-soft (selected rows, tinted buttons); main is under 4.5:1 there. */
		primaryText: string;
	}
	interface PaletteOptions {
		surface?: { main: string; hover: string; strong: string };
		primarySoft?: string;
	}
}

export const radius = { card: 12, control: 8, pill: 999 } as const;

/** Height of the fixed top bar. */
export const TOP_BAR_HEIGHT = 56;

/** Height of the mobile bottom bar (below md), without the device safe-area inset. */
export const BOTTOM_NAV_HEIGHT = 56;

const tokens = {
	light: {
		primary: "#8E51E2",
		primaryDark: "#7639C9",
		primarySoft: "#F1E8FD",
		onPrimary: "#FFFFFF",
		primaryText: "#7639C9",
		background: "#F0F2F5",
		paper: "#FFFFFF",
		text: "#050505",
		textSecondary: "#65676B",
		divider: "#CED0D4",
		surface: "#F0F2F5",
		surfaceHover: "#F2F2F2",
		surfaceStrong: "#E4E6EB",
		focusRing: "rgba(142, 81, 226, 0.55)",
		shadow: "0 1px 2px rgba(0, 0, 0, 0.2)",
		menuShadow: "0 12px 28px 0 rgba(0, 0, 0, 0.2), 0 2px 4px 0 rgba(0, 0, 0, 0.1)",
	},
	dark: {
		primary: "#A97BF0",
		primaryDark: "#9663E6",
		primarySoft: "#33264A",
		onPrimary: "#18191A",
		primaryText: "#B794F4",
		background: "#18191A",
		paper: "#242526",
		text: "#E4E6EB",
		textSecondary: "#B0B3B8",
		divider: "#3E4042",
		surface: "#3A3B3C",
		surfaceHover: "#3A3B3C",
		surfaceStrong: "#4E4F50",
		focusRing: "rgba(169, 123, 240, 0.7)",
		shadow: "0 1px 2px rgba(0, 0, 0, 0.4)",
		menuShadow: "0 12px 28px 0 rgba(0, 0, 0, 0.5), 0 2px 4px 0 rgba(0, 0, 0, 0.3)",
	},
} as const;

const fontFamily =
	'-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"';

export function buildTheme(mode: PaletteMode): Theme {
	const t = tokens[mode];
	/** Keyboard focus ring. Only shown for keyboard focus (focus-visible), never on mouse click. */
	const focusRing = { outline: `2px solid ${t.focusRing}`, outlineOffset: 2 };

	return createTheme({
		palette: {
			mode,
			primary: { main: t.primary, dark: t.primaryDark, contrastText: t.onPrimary },
			secondary: { main: t.textSecondary },
			background: { default: t.background, paper: t.paper },
			text: { primary: t.text, secondary: t.textSecondary },
			divider: t.divider,
			surface: { main: t.surface, hover: t.surfaceHover, strong: t.surfaceStrong },
			primarySoft: t.primarySoft,
			action: { hover: mode === "light" ? "rgba(0, 0, 0, 0.05)" : "rgba(255, 255, 255, 0.08)" },
		},
		shape: { borderRadius: radius.control },
		typography: {
			fontFamily,
			allVariants: { fontFamily, textTransform: "none" },
			h1: { fontSize: "2rem", fontWeight: 700, lineHeight: 1.2 },
			h2: { fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.25 },
			h3: { fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.3 },
			h4: { fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.25 },
			h5: { fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.3 },
			h6: { fontSize: "1.0625rem", fontWeight: 600, lineHeight: 1.3 },
			subtitle1: { fontSize: "0.9375rem", fontWeight: 600, lineHeight: 1.34 },
			subtitle2: { fontSize: "0.8125rem", fontWeight: 600, lineHeight: 1.34 },
			body1: { fontSize: "0.9375rem", lineHeight: 1.34 },
			body2: { fontSize: "0.8125rem", lineHeight: 1.34 },
			caption: { fontSize: "0.75rem", lineHeight: 1.34 },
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
						"--app-on-primary": t.onPrimary,
						"--app-primary-text": t.primaryText,
						"--app-bg": t.background,
						"--app-paper": t.paper,
						"--app-text": t.text,
						"--app-text-secondary": t.textSecondary,
						"--app-divider": t.divider,
						"--app-surface": t.surface,
						"--app-surface-hover": t.surfaceHover,
						"--app-surface-strong": t.surfaceStrong,
						"--app-shadow": t.shadow,
						"--app-shadow-menu": t.menuShadow,
						"--app-focus-ring": t.focusRing,
						colorScheme: mode,
					},
					body: { backgroundColor: t.background, color: t.text },
					a: { color: "inherit", textDecoration: "none" },
					// Plain links and native buttons (NavLink rows, custom buttons) get the same ring as MUI controls.
					"a:focus-visible, button:focus-visible, [role='button']:focus-visible, [tabindex]:not([tabindex='-1']):focus-visible":
						focusRing,
					"*::-webkit-scrollbar": { width: 8, height: 8 },
					"*::-webkit-scrollbar-thumb": { backgroundColor: t.surfaceStrong, borderRadius: 8 },
					"@media (prefers-reduced-motion: reduce)": {
						"*, *::before, *::after": {
							animationDuration: "0.01ms !important",
							animationIterationCount: "1 !important",
							transitionDuration: "0.01ms !important",
							scrollBehavior: "auto !important",
						},
					},
				},
			},
			MuiButtonBase: {
				styleOverrides: {
					root: { "&.Mui-focusVisible": focusRing },
				},
			},
			MuiPaper: {
				styleOverrides: {
					root: { backgroundImage: "none" },
					rounded: { borderRadius: radius.card },
					elevation1: { boxShadow: t.shadow },
				},
			},
			MuiCard: {
				defaultProps: { elevation: 1 },
				styleOverrides: { root: { borderRadius: radius.card } },
			},
			MuiDialog: {
				styleOverrides: { paper: { borderRadius: radius.card, boxShadow: t.menuShadow } },
			},
			MuiAppBar: {
				defaultProps: { elevation: 0 },
				styleOverrides: {
					root: {
						backgroundColor: t.paper,
						color: t.text,
						borderRadius: 0,
						boxShadow: mode === "light" ? "0 1px 2px rgba(0, 0, 0, 0.1)" : `0 1px 0 ${t.divider}`,
					},
				},
			},
			MuiMenu: {
				styleOverrides: { paper: { boxShadow: t.menuShadow, borderRadius: radius.control } },
			},
			MuiPopover: {
				styleOverrides: { paper: { boxShadow: t.menuShadow, borderRadius: radius.control } },
			},
			MuiButton: {
				defaultProps: { disableElevation: true },
				styleOverrides: {
					root: {
						borderRadius: radius.control,
						"&:active": { boxShadow: "none" },
					},
					sizeLarge: { minHeight: 44, fontSize: "1rem" },
				},
			},
			MuiIconButton: {
				styleOverrides: {
					root: {
						border: "0px",
						"&:active": { boxShadow: "none" },
						// Finger-sized targets on touch screens; mouse layouts keep their compact sizes.
						"@media (pointer: coarse)": { minWidth: 40, minHeight: 40 },
					},
				},
			},
			MuiDivider: {
				styleOverrides: { root: { borderColor: t.divider } },
			},
			MuiOutlinedInput: {
				styleOverrides: { root: { borderRadius: radius.control } },
			},
			MuiListItemButton: {
				styleOverrides: { root: { borderRadius: radius.control } },
			},
			MuiChip: {
				styleOverrides: { root: { fontWeight: 600 } },
			},
			MuiTab: {
				styleOverrides: { root: { textTransform: "none", fontWeight: 600, fontSize: "0.9375rem" } },
			},
			MuiSkeleton: {
				defaultProps: { animation: "wave" },
				styleOverrides: { root: { backgroundColor: t.surfaceStrong } },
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
