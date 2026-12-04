import { createContext, useContext } from "react";
import { PaletteMode } from "@mui/material";

export interface ColorModeValue {
	mode: PaletteMode;
	toggleColorMode: () => void;
}

export const ColorModeContext = createContext<ColorModeValue>({ mode: "light", toggleColorMode: () => undefined });

export const useColorMode = () => useContext(ColorModeContext);
