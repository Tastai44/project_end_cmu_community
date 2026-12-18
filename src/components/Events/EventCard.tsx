import { Box, Card, CardActionArea, Typography } from "@mui/material";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import { Link as RouterLink } from "react-router-dom";
import { EventPost } from "../../interface/Event";
import { useImageUrls } from "../../hooks/useImageUrls";
import { useUser } from "../../hooks/useUser";
import { UserAvatar } from "../ui";
import { eventDate } from "../../helper/eventDate";

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** Event tile: cover, date badge, title, when, where, interested count and host. */
export default function EventCard({ event }: { event: EventPost }) {
	const { urlFor } = useImageUrls();
	const { user: host } = useUser(event.owner);
	const cover = urlFor(event.coverPhoto);
	const start = eventDate(event.startDate);
	const end = eventDate(event.endDate);
	const day = (date: Date) => date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
	const when = start
		? `${day(start)}${event.startTime ? `, ${event.startTime}` : ""}${end && !sameDay(start, end) ? ` – ${day(end)}` : ""}`
		: event.startDate;
	const interested = event.interest?.length ?? 0;
	const hostName = host ? `${host.firstName} ${host.lastName}` : "";

	return (
		<Card sx={{ height: "100%" }}>
			<CardActionArea component={RouterLink} to={`/eventsDetail/${event.eventId}`} sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start" }}>
				<Box sx={{ position: "relative", aspectRatio: "16 / 9", bgcolor: "var(--app-primary-soft)", color: "primary.main", display: "grid", placeItems: "center", backgroundImage: cover ? `url("${cover}")` : "none", backgroundSize: "cover", backgroundPosition: "center" }}>
					{!cover && <EventOutlinedIcon sx={{ fontSize: 48 }} aria-hidden />}
					{start && (
						<Box aria-hidden sx={{ position: "absolute", left: 12, top: 12, bgcolor: "background.paper", borderRadius: 2, px: 1, py: 0.5, textAlign: "center", boxShadow: "var(--app-shadow)", lineHeight: 1 }}>
							<Typography sx={{ fontSize: 11, fontWeight: 700, color: "error.main", textTransform: "uppercase" }}>
								{start.toLocaleDateString(undefined, { month: "short" })}
							</Typography>
							<Typography sx={{ fontSize: 20, fontWeight: 700, lineHeight: 1.1 }}>{start.getDate()}</Typography>
						</Box>
					)}
				</Box>
				<Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 0.5, flexGrow: 1 }}>
					<Typography variant="body2" sx={{ color: "error.main", fontWeight: 600 }}>{when}</Typography>
					<Typography component="h3" sx={{ fontWeight: 700, fontSize: 16, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
						{event.title}
					</Typography>
					{event.location && (
						<Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }}>
							<PlaceOutlinedIcon sx={{ fontSize: 16, flexShrink: 0 }} />
							<Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.location}</Box>
						</Typography>
					)}
					<Box sx={{ mt: "auto", pt: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
						{host ? (
							<Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
								<UserAvatar name={hostName} photo={host.profilePhoto} size={24} />
								<Typography variant="caption" color="text.secondary" noWrap>Hosted by {host.firstName}</Typography>
							</Box>
						) : <span />}
						{interested > 0 && (
							<Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.25, flexShrink: 0 }}>
								<StarBorderIcon sx={{ fontSize: 16 }} /> {interested} interested
							</Typography>
						)}
					</Box>
				</Box>
			</CardActionArea>
		</Card>
	);
}
