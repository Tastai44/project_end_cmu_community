import { FormEvent, useEffect, useState } from "react";
import { Alert, Box, Button, Link, Paper, TextField } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import PopupAlert from "../components/PopupAlert";
import Loading from "../components/Loading";

/** Landing page for the password-reset link: lets the user choose a new password. */
export default function ResetPassword() {
	const navigate = useNavigate();
	const auth = useAuth();
	const [allowed, setAllowed] = useState<boolean | null>(null);
	const [password, setPassword] = useState("");
	const [confirm, setConfirm] = useState("");
	const [busy, setBusy] = useState(false);
	const [formError, setFormError] = useState("");
	const mismatch = confirm !== "" && password !== confirm;

	useEffect(() => {
		auth.isRecoveryPending().then((pending) => setAllowed(pending || !!auth.user));
	}, [auth]);

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault();
		if (password !== confirm) {
			setFormError("The two passwords don't match.");
			return;
		}
		setFormError("");
		setBusy(true);
		try {
			await auth.updatePassword(password);
			PopupAlert("Password updated", "success");
			navigate("/");
		} catch (error) {
			setFormError(error instanceof Error ? error.message : "Couldn't update your password. Please try again.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
			<Loading openLoading={busy || allowed === null} />
			<Paper sx={{ p: 4, width: "100%", maxWidth: "420px", textAlign: "center" }}>
				<Box sx={{ fontSize: "32px", mb: 3 }}>Reset password</Box>
				{allowed === false ? (
					<Box>
						This reset link is invalid or has expired.{" "}
						<Link component="button" type="button" onClick={() => navigate("/login")}>
							Back to log in
						</Link>
					</Box>
				) : (
					<Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
						<TextField
							label="New password"
							type="password"
							autoComplete="new-password"
							helperText="At least 6 characters"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>
						<TextField
							label="Confirm new password"
							type="password"
							autoComplete="new-password"
							value={confirm}
							onChange={(e) => setConfirm(e.target.value)}
							error={mismatch}
							helperText={mismatch ? "Doesn't match the new password" : undefined}
						/>
						{formError && (
							<Alert severity="error" role="alert">
								{formError}
							</Alert>
						)}
						<Button type="submit" variant="contained" disabled={busy || !password}>
							Update password
						</Button>
					</Box>
				)}
			</Paper>
		</Box>
	);
}
