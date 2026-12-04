import React from "react";
import ReactDOM from "react-dom/client";
import { SnackbarProvider } from "notistack";
import App from "./App.tsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import ColorModeProvider from "./utils/ColorModeProvider";
import { initData } from "./data";
import AuthProvider from "./auth/AuthProvider";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);

// The temporary data store must be loaded before any component reads from it.
initData()
	.catch((error) => console.error("Failed to initialise data store", error))
	.finally(() => root.render(
	<ColorModeProvider>
		<React.StrictMode>
			<BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
				<SnackbarProvider>
					<AuthProvider>
						<App />
					</AuthProvider>
				</SnackbarProvider>
			</BrowserRouter>
		</React.StrictMode>
	</ColorModeProvider>
));
