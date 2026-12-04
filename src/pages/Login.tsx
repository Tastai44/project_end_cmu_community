import { FormEvent, useState } from "react";
import {
	Box,
	Button,
	CardMedia,
	Divider,
	Grid,
	Link,
	Modal,
	Paper,
	TextField,
	styled,
} from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import { Navigate, useNavigate } from "react-router-dom";
import community from "/images/communityPic.png";

import { themeApp } from "../utils/Theme";
import Privacy from "../components/Privacy";
import PopupAlert from "../components/PopupAlert";
import Loading from "../components/Loading";
import { useAuth } from "../auth/AuthContext";

const Item = styled(Paper)(({ theme }) => ({
	backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
	...theme.typography.body2,
	padding: theme.spacing(1),
	textAlign: "center",
	color: theme.palette.text.secondary,
	height: "600px",
}));

type Mode = "signIn" | "signUp" | "reset";

const titles: Record<Mode, string> = { signIn: "Log in", signUp: "Sign up", reset: "Reset password" };
const submitLabels: Record<Mode, string> = { signIn: "Sign In", signUp: "Sign Up", reset: "Send reset link" };

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong");

export default function Login() {
	const navigate = useNavigate();
	const auth = useAuth();
	const [openPrivacy, setOpenPrivacy] = useState(false);
	const [mode, setMode] = useState<Mode>("signIn");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [busy, setBusy] = useState(false);

	if (auth.status === "ready" && auth.user) {
		return <Navigate to="/" replace />;
	}

	const switchMode = (next: Mode) => {
		setMode(next);
		setPassword("");
	};

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault();
		if (!email || (mode !== "reset" && !password)) {
			PopupAlert("Please fill in all information", "warning");
			return;
		}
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
			PopupAlert(errorMessage(error), "error");
		} finally {
			setBusy(false);
		}
	};

	const handleGoogle = async () => {
		setBusy(true);
		try {
			await auth.signInWithGoogle();
		} catch (error) {
			PopupAlert(errorMessage(error), "error");
			setBusy(false);
		}
	};

	return (
		<>
			<Loading openLoading={busy || auth.status === "loading"} />
			<Modal
				open={openPrivacy}
			>
				<Box>
					<Privacy handleclose={() => setOpenPrivacy(false)} />
				</Box>
			</Modal>
			<Box sx={{
				flexGrow: 1, mt: 8,
				[themeApp.breakpoints.down("lg")]: {
					mt: 2
				}
			}}>
				<Grid container spacing={1} sx={{
					[themeApp.breakpoints.down("lg")]: {
						flexDirection: "column"
					}
				}}>
					<Grid item xs={12} md={6}>
						<Item>
							<Box sx={{ fontSize: "25px" }}>
								WELCOME <br />
								TO <br />
								CMU <br />
								COMMUNITY
							</Box>
							<CardMedia
								sizes="medium"
								component="img"
								width={"100%"}
								height={"70%"}
								image={community}
								alt="Paella dish"
							/>
						</Item>
					</Grid>
					<Grid item xs={12} md={6}>
						<Item>
							<Box
								component="form"
								onSubmit={handleSubmit}
								noValidate
								sx={{
									mt: "10%",
									mx: "auto",
									maxWidth: "420px",
									display: "flex",
									flexDirection: "column",
									gap: 1,
								}}
							>
								<Box sx={{ fontSize: "40px", mb: 3 }}>{titles[mode]}</Box>
								<TextField
									required
									id="email"
									label="Email"
									variant="outlined"
									type="email"
									autoComplete="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
								{mode !== "reset" && (
									<TextField
										required
										id="password"
										label="Password"
										variant="outlined"
										type="password"
										autoComplete={mode === "signUp" ? "new-password" : "current-password"}
										helperText={mode === "signUp" ? "At least 6 characters" : undefined}
										value={password}
										onChange={(e) => setPassword(e.target.value)}
									/>
								)}
								{mode === "signIn" && (
									<Link component="button" type="button" variant="body2" sx={{ alignSelf: "flex-end" }}
										onClick={() => switchMode("reset")}>
										Forgot password?
									</Link>
								)}
								<Button
									type="submit"
									size="small"
									disabled={busy}
									sx={{
										display: "flex",
										alignSelf: "flex-start",
										px: 2,
										backgroundColor: "primary.main",
										color: "white",
										"&:hover": {
											background: "primary.contrastText",
											color: "black",
										},
									}}
								>
									{submitLabels[mode]}
								</Button>

								{mode !== "reset" && (
									<>
										<Divider sx={{ my: 1 }}>or</Divider>
										<Button
											variant="outlined"
											startIcon={<GoogleIcon />}
											onClick={handleGoogle}
											disabled={busy}
										>
											Continue with Google
										</Button>
									</>
								)}

								<Box sx={{ mt: 2 }}>
									{mode === "signIn" ? (
										<>
											Don't have an account?{" "}
											<Link component="button" type="button" variant="body2" onClick={() => switchMode("signUp")}>
												Sign up
											</Link>
										</>
									) : (
										<>
											{mode === "signUp" ? "Already have an account? " : "Remembered it? "}
											<Link component="button" type="button" variant="body2" onClick={() => switchMode("signIn")}>
												Log in
											</Link>
										</>
									)}
								</Box>

								{auth.mode === "demo" && (
									<Box sx={{ mt: 2, fontSize: "12px", color: "text.disabled" }}>
										Demo mode (Supabase not configured): accounts live only in this browser.
										Try alice@example.com / password123
									</Box>
								)}
							</Box>
						</Item>
					</Grid>
				</Grid>
			</Box>
		</>
	);
}
