import { useState, ChangeEvent, FormEvent } from "react";
import {
    Autocomplete,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    InputAdornment,
    MenuItem,
    TextField,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { User } from "../../interface/User";
import PopupAlert from "../PopupAlert";
import { faculties } from "../../helper/Faculties";
import { api } from "../../data";

const ABOUT_MAX = 300;
const YEARS = ["1", "2", "3", "4", "5", "6"];
const STATUSES = [
    { value: "Single", label: "Single" },
    { value: "In relationship", label: "In a relationship" },
    { value: "Undefined", label: "Prefer not to say" },
];

interface EditProfileProps {
    open: boolean;
    onClose: () => void;
    user: User;
}

function EditProfileForm({ onClose, user }: Omit<EditProfileProps, "open">) {
    const [form, setForm] = useState({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
        username: user.username ?? "",
        aboutMe: user.aboutMe ?? "",
        instagram: (user.instagram ?? "").replace(/^@/, ""),
        year: user.year ?? "",
        status: user.status ?? "",
    });
    const [faculty, setFaculty] = useState(user.faculty ?? "");
    const [touched, setTouched] = useState(false);
    const [saving, setSaving] = useState(false);

    const firstNameError = touched && form.firstName.trim() === "";
    const lastNameError = touched && form.lastName.trim() === "";

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setTouched(true);
        if (form.firstName.trim() === "" || form.lastName.trim() === "") return;
        setSaving(true);
        try {
            await api.users.update(user.uid, {
                username: form.username.trim(),
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: user.email ?? "",
                aboutMe: form.aboutMe.trim(),
                faculty: faculty ?? "",
                instagram: form.instagram.trim(),
                status: form.status,
                year: form.year,
            });
            onClose();
            PopupAlert("Profile updated", "success");
        } catch (error) {
            console.error("Error updating profile: ", error);
            PopupAlert("Couldn't save your profile. Please try again.", "error");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: "contents" }}>
            <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box sx={{ display: "flex", gap: 2, flexDirection: { xs: "column", sm: "row" } }}>
                    <TextField
                        fullWidth
                        required
                        autoFocus
                        label="First name"
                        name="firstName"
                        autoComplete="given-name"
                        value={form.firstName}
                        onChange={handleChange}
                        error={firstNameError}
                        helperText={firstNameError ? "Enter your first name" : undefined}
                    />
                    <TextField
                        fullWidth
                        required
                        label="Last name"
                        name="lastName"
                        autoComplete="family-name"
                        value={form.lastName}
                        onChange={handleChange}
                        error={lastNameError}
                        helperText={lastNameError ? "Enter your last name" : undefined}
                    />
                </Box>
                <TextField
                    fullWidth
                    label="Username"
                    name="username"
                    autoComplete="username"
                    value={form.username}
                    onChange={handleChange}
                    InputProps={{ startAdornment: <InputAdornment position="start">@</InputAdornment> }}
                />
                <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    maxRows={8}
                    label="About me"
                    name="aboutMe"
                    value={form.aboutMe}
                    onChange={handleChange}
                    inputProps={{ maxLength: ABOUT_MAX }}
                    helperText={`${form.aboutMe.length}/${ABOUT_MAX}`}
                    FormHelperTextProps={{ sx: { textAlign: "right" } }}
                />
                <Autocomplete
                    options={faculties}
                    value={faculty || null}
                    onChange={(_event, value) => setFaculty(value ?? "")}
                    isOptionEqualToValue={(option, value) => option === value}
                    renderInput={(params) => <TextField {...params} label="Faculty" />}
                />
                <Box sx={{ display: "flex", gap: 2 }}>
                    <TextField select fullWidth label="Year" name="year" value={YEARS.includes(form.year) ? form.year : ""} onChange={handleChange}>
                        <MenuItem value="">Not set</MenuItem>
                        {YEARS.map((year) => (
                            <MenuItem key={year} value={year}>Year {year}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        select
                        fullWidth
                        label="Relationship"
                        name="status"
                        value={STATUSES.some((status) => status.value === form.status) ? form.status : ""}
                        onChange={handleChange}
                    >
                        <MenuItem value="">Not set</MenuItem>
                        {STATUSES.map((status) => (
                            <MenuItem key={status.value} value={status.value}>{status.label}</MenuItem>
                        ))}
                    </TextField>
                </Box>
                <TextField
                    fullWidth
                    label="Instagram"
                    name="instagram"
                    placeholder="username"
                    value={form.instagram}
                    onChange={handleChange}
                    InputProps={{ startAdornment: <InputAdornment position="start">@</InputAdornment> }}
                />
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} sx={{ bgcolor: "var(--app-surface-strong)", color: "var(--app-text)", "&:hover": { bgcolor: "var(--app-divider)" } }}>
                    Cancel
                </Button>
                <Button type="submit" variant="contained" disabled={saving}>
                    {saving ? "Saving…" : "Save"}
                </Button>
            </DialogActions>
        </Box>
    );
}

/** "Edit profile" dialog (full screen on phones). The form resets each time it opens. */
export default function EditProfile({ open, onClose, user }: EditProfileProps) {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
    return (
        <Dialog open={open} onClose={onClose} fullScreen={fullScreen} fullWidth maxWidth="sm" aria-labelledby="edit-profile-title">
            <DialogTitle id="edit-profile-title" sx={{ pr: 6 }}>
                Edit profile
                <IconButton aria-label="Close" onClick={onClose} sx={{ position: "absolute", right: 12, top: 12 }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            {open && <EditProfileForm onClose={onClose} user={user} />}
        </Dialog>
    );
}
