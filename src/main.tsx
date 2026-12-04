import React from "react";
import ReactDOM from "react-dom/client";
import { SnackbarProvider } from "notistack";
import App from "./App.tsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "@emotion/react";
import { themeApp } from "./utils/Theme.tsx";
import { initData } from "./data";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);

// The temporary data store must be loaded before any component reads from it.
initData()
	.catch((error) => console.error("Failed to initialise data store", error))
	.finally(() => root.render(
	<ThemeProvider theme={themeApp}>
		<React.StrictMode>
			<BrowserRouter>
				<SnackbarProvider>
					<App />
				</SnackbarProvider>
			</BrowserRouter>
		</React.StrictMode>
	</ThemeProvider>
));
