import { ReactNode, useCallback, useMemo, useState } from "react";
import { CssBaseline, PaletteMode, ThemeProvider } from "@mui/material";
import { buildTheme } from "./Theme";
import { ColorModeContext } from "./ColorModeContext";

const STORAGE_KEY = "cmu-explore-color-mode";

function initialMode(): PaletteMode {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === "light" || saved === "dark") return saved;
	} catch {
		// storage unavailable: fall back to the system preference
	}
	return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Provides the MUI theme for the current light/dark mode and a toggle remembered per browser. */
export default function ColorModeProvider({ children }: { children: ReactNode }) {
	const [mode, setMode] = useState<PaletteMode>(initialMode);

	const toggleColorMode = useCallback(() => {
		setMode((previous) => {
			const next = previous === "light" ? "dark" : "light";
			try {
				localStorage.setItem(STORAGE_KEY, next);
			} catch {
				// not persisted; the toggle still works for this session
			}
			return next;
		});
	}, []);

	const theme = useMemo(() => buildTheme(mode), [mode]);
	const value = useMemo(() => ({ mode, toggleColorMode }), [mode, toggleColorMode]);

	return (
		<ColorModeContext.Provider value={value}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				{children}
			</ThemeProvider>
		</ColorModeContext.Provider>
	);
}
