import { FormEvent, useState } from "react";
import { Alert, Box, Button, CardMedia, Divider, Link, Modal, Paper, TextField } from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import { Navigate, useNavigate } from "react-router-dom";
import community from "/images/communityPic.png";

import Privacy from "../components/Privacy";
import PopupAlert from "../components/PopupAlert";
import Loading from "../components/Loading";
import { useAuth } from "../auth/AuthContext";

type Mode = "signIn" | "signUp" | "reset";

const titles: Record<Mode, string> = { signIn: "Log in", signUp: "Sign up", reset: "Reset password" };
const submitLabels: Record<Mode, string> = { signIn: "Log in", signUp: "Sign up", reset: "Send reset link" };

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong");

export default function Login() {
	const navigate = useNavigate();
	const auth = useAuth();
	const [openPrivacy, setOpenPrivacy] = useState(false);
	const [mode, setMode] = useState<Mode>("signIn");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [busy, setBusy] = useState(false);
	// Shown inline above the submit button (and announced), so it stays visible while the user fixes it.
	const [formError, setFormError] = useState("");

	if (auth.status === "ready" && auth.user) {
		return <Navigate to="/" replace />;
	}

	const switchMode = (next: Mode) => {
		setMode(next);
		setPassword("");
		setFormError("");
	};

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault();
		if (!email || (mode !== "reset" && !password)) {
			setFormError(mode === "reset" ? "Enter your email address." : "Enter your email address and password.");
			return;
		}
		setFormError("");
		setBusy(true);
		try {
			if (mode === "signIn") {
				await auth.signInWithEmail(email, password);
			} else if (mode === "signUp") {
				const { needsEmailConfirmation } = await auth.signUpWithEmail(email, password);
				if (needsEmailConfirmation) {
					PopupAlert("Check your email to confirm your account, then log in", "info");
					switchMode("signIn");
				}
			} else {
				const { demoRedirectTo } = await auth.sendPasswordReset(email);
				if (demoRedirectTo) {
					navigate(demoRedirectTo);
				} else {
					PopupAlert("If that email has an account, a reset link is on its way", "info");
					switchMode("signIn");
				}
			}
		} catch (error) {
			setFormError(errorMessage(error));
		} finally {
			setBusy(false);
		}
	};

	const handleGoogle = async () => {
		setBusy(true);
		try {
			await auth.signInWithGoogle();
		} catch (error) {
			setFormError(errorMessage(error));
			setBusy(false);
		}
	};

	const inputSx = { "& .MuiOutlinedInput-root": { fontSize: 17 }, "& input": { py: 1.75 } };

	return (
		<>
			<Loading openLoading={busy || auth.status === "loading"} />
			<Modal open={openPrivacy}>
				<Box>
					<Privacy handleclose={() => setOpenPrivacy(false)} />
				</Box>
			</Modal>
			<Box
				sx={{
					minHeight: "100vh",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					py: { xs: 3, md: 6 },
				}}
			>
				<Box
					sx={{
						display: "flex",
						flexDirection: { xs: "column", md: "row" },
						alignItems: "center",
						gap: { xs: 3, md: 8 },
						width: "100%",
						maxWidth: 980,
					}}
				>
					{/* Brand */}
					<Box sx={{ flex: 1, textAlign: { xs: "center", md: "left" } }}>
						<Box sx={{ color: "primary.main", fontWeight: 800, fontSize: { xs: 40, md: 56 }, lineHeight: 1.1, letterSpacing: "-1px" }}>
							CMU Explore
						</Box>
						<Box sx={{ mt: 1.5, fontSize: { xs: 20, md: 26 }, lineHeight: 1.25, color: "text.primary", maxWidth: 500, mx: { xs: "auto", md: 0 } }}>
							Connect with friends and the CMU community.
						</Box>
						<CardMedia
							component="img"
							image={community}
							alt="Students sharing moments together"
							sx={{ display: { xs: "none", md: "block" }, mt: 3, width: "100%", maxWidth: 460, borderRadius: 2 }}
						/>
					</Box>

					{/* Form card */}
					<Box sx={{ width: "100%", maxWidth: 396, flexShrink: 0 }}>
						<Paper
							component="form"
							onSubmit={handleSubmit}
							noValidate
							sx={{
								p: 2,
								display: "flex",
								flexDirection: "column",
								gap: 1.5,
								boxShadow: "var(--app-shadow-menu)",
							}}
						>
							{mode !== "signIn" && (
								<Box sx={{ fontSize: 24, fontWeight: 700, color: "text.primary", textAlign: "center" }}>{titles[mode]}</Box>
							)}
							<TextField
								required
								id="email"
								placeholder="Email address"
								inputProps={{ "aria-label": "Email" }}
								type="email"
								autoComplete="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								sx={inputSx}
							/>
							{mode !== "reset" && (
								<TextField
									required
									id="password"
									placeholder="Password"
									inputProps={{ "aria-label": "Password" }}
									type="password"
									autoComplete={mode === "signUp" ? "new-password" : "current-password"}
									helperText={mode === "signUp" ? "At least 6 characters" : undefined}
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									sx={inputSx}
								/>
							)}
							{formError && (
								<Alert severity="error" role="alert">
									{formError}
								</Alert>
							)}
							<Button type="submit" variant="contained" disabled={busy} sx={{ py: 1.25, fontSize: 20, fontWeight: 700 }}>
								{submitLabels[mode]}
							</Button>

							{mode === "signIn" && (
								<Link component="button" type="button" variant="body2" sx={{ alignSelf: "center", fontSize: 14 }}
									onClick={() => switchMode("reset")}>
									Forgot password?
								</Link>
							)}

							{mode !== "reset" && (
								<Button
									variant="outlined"
									startIcon={<GoogleIcon />}
									onClick={handleGoogle}
									disabled={busy}
									sx={{ py: 1, fontSize: 15, color: "text.primary", borderColor: "divider" }}
								>
									Continue with Google
								</Button>
							)}

							<Divider sx={{ my: 0.5 }} />

							{mode === "signIn" ? (
								<Button
									type="button"
									variant="contained"
									color="success"
									onClick={() => switchMode("signUp")}
									sx={{ alignSelf: "center", px: 2, py: 1, fontSize: 17, fontWeight: 700, bgcolor: "#42B72A", "&:hover": { bgcolor: "#36A420" } }}
								>
									Create new account
								</Button>
							) : (
								<Box sx={{ textAlign: "center", fontSize: 15, color: "text.secondary" }}>
									{mode === "signUp" ? "Already have an account? " : "Remembered it? "}
									<Link component="button" type="button" variant="body2" sx={{ fontSize: 15 }} onClick={() => switchMode("signIn")}>
										Log in
									</Link>
								</Box>
							)}
						</Paper>

						<Box sx={{ mt: 2, textAlign: "center", fontSize: 13, color: "text.secondary" }}>
							<Link component="button" type="button" onClick={() => setOpenPrivacy(true)} sx={{ fontSize: 13 }}>
								Privacy policy
							</Link>
							{auth.mode === "demo" && (
								<Box sx={{ mt: 1 }}>
									Demo mode (Supabase not configured): accounts live only in this browser.
									Try alice@example.com / password123
								</Box>
							)}
						</Box>
					</Box>
				</Box>
			</Box>
		</>
	);
}
