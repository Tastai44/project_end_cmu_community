import { Avatar, AvatarProps } from "@mui/material";
import { useImageUrls } from "../../hooks/useImageUrls";

interface UserAvatarProps extends Omit<AvatarProps, "src" | "alt"> {
	/** Full name: used for the alt text and the initials fallback. */
	name?: string;
	/** Stored file name of the profile photo (User.profilePhoto). */
	photo?: string;
	/** Already-resolved image URL; takes precedence over `photo`. */
	src?: string;
	size?: number;
}

function initials(name?: string) {
	if (!name) return "";
	return name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");
}

/** Round user picture that resolves its own image URL and falls back to initials. */
export default function UserAvatar({ name, photo, src, size = 40, sx, ...rest }: UserAvatarProps) {
	const { urlFor } = useImageUrls();
	const url = src ?? urlFor(photo);
	return (
		<Avatar
			alt={name ?? "User"}
			src={url}
			{...rest}
			sx={[
				{
					width: size,
					height: size,
					fontSize: size * 0.4,
					fontWeight: 600,
					bgcolor: "var(--app-primary-soft)",
					color: "var(--app-primary-text)",
				},
				...(Array.isArray(sx) ? sx : [sx]),
			]}
		>
			{initials(name)}
		</Avatar>
	);
}
