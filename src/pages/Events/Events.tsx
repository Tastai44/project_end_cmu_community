import { useState, useEffect } from "react";
import { Box, Button, Chip, FormControlLabel, InputAdornment, Modal, Paper, Stack, Switch, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import AddEvent from "../../components/Events/AddEvent";
import EventCard from "../../components/Events/EventCard";
import { EventPost } from "../../interface/Event";
import { CardGridSkeleton, EmptyState, PageHeader } from "../../components/ui";
import { api } from "../../data";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { eventOverlaps } from "../../helper/eventDate";
import { DATE_RANGES, DateRange, rangeBounds } from "../../helper/dateRange";


export default function Events() {
	const { uid } = useCurrentUser();
	const [open, setOpen] = useState(false);
	const [searchValue, setValue] = useState("");
	const [range, setRange] = useState<DateRange>("all");
	const [interested, setInterested] = useState(false);
	const [eventData, setEventData] = useState<EventPost[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		setLoading(true);
		return api.events.watch({ sort: "startDate" }, (queriedData) => {
			setEventData(queriedData);
			setLoading(false);
		});
	}, []);

	const bounds = rangeBounds(range);
	const query = searchValue.trim().toLowerCase();
	const shown = eventData
		.filter((event) => !bounds || eventOverlaps(event.startDate, event.endDate, bounds[0], bounds[1]))
		.filter((event) => !interested || event.interest.some((inter) => inter.interestBy === uid))
		.filter((event) => !query || `${event.title} ${event.topic} ${event.location}`.toLowerCase().includes(query));
	const filtered = range !== "all" || interested || query !== "";

	return (
		<Box sx={{ width: "100%" }}>
			<Modal open={open} onClose={() => setOpen(false)} aria-label="Create event">
				<Box>
					<AddEvent closeAdd={() => setOpen(false)} />
				</Box>
			</Modal>
			<PageHeader
				icon={<EventOutlinedIcon />}
				title="Events"
				subtitle="What's happening around CMU"
				actions={
					<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
						Create event
					</Button>
				}
			/>
			<Paper sx={{ p: 1.5, mb: 2 }}>
				<Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
					<TextField
						size="small"
						placeholder="Search events by name, topic or place"
						value={searchValue}
						onChange={(event) => setValue(event.target.value)}
						inputProps={{ "aria-label": "Search events" }}
						InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
						sx={{ flex: "1 1 260px" }}
					/>
					<FormControlLabel
						control={<Switch checked={interested} onChange={() => setInterested(!interested)} />}
						label="Only events I'm interested in"
						sx={{ mr: 0 }}
					/>
				</Box>
				<Stack direction="row" spacing={1} sx={{ mt: 1.5, overflowX: "auto" }} role="group" aria-label="When">
					{DATE_RANGES.map((item) => (
						<Chip
							key={item.key}
							label={item.label}
							color={range === item.key ? "primary" : "default"}
							variant={range === item.key ? "filled" : "outlined"}
							onClick={() => setRange(item.key)}
							aria-pressed={range === item.key}
						/>
					))}
				</Stack>
			</Paper>
			{loading ? (
				<CardGridSkeleton count={6} minWidth={240} />
			) : shown.length === 0 ? (
				<Paper>
					{filtered ? (
						<EmptyState icon={<EventOutlinedIcon />} title="No events match" description="Try another period, or clear the search and filters." />
					) : (
						<EmptyState
							icon={<EventOutlinedIcon />}
							title="No events yet"
							description="Plan something and invite people along."
							action={<Button variant="contained" onClick={() => setOpen(true)}>Create event</Button>}
						/>
					)}
				</Paper>
			) : (
				<Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))" }}>
					{shown.map((event) => <EventCard key={event.eventId} event={event} />)}
				</Box>
			)}
		</Box>
	);
}
