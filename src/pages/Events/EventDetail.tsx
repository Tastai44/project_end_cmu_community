import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Box, Stack } from "@mui/material";
import DetailCard from "../../components/Events/DetailCard";
import Host from "../../components/Events/Host";
import CoverPhoto from "../../components/Events/CoverPhoto";
import { EventPost } from "../../interface/Event";
import ShareCard from "../../components/MContainer/LazyShareCard";
import { User } from "../../interface/User";
import InterestedContainer from "../../components/Events/InterestedContainer";
import { api } from "../../data";
import NotAvailable from "../../components/NotAvailable";

export default function EventDetail() {
	const { eventId } = useParams();
	const [openShare, setOpenShare] = useState(false);
	const [data, setData] = useState<EventPost[]>([]);
    const [loaded, setLoaded] = useState(false);
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [imageUrls, setImageUrls] = useState<string[]>([]);
	const [reFreshImage, setReFreshImage] = useState(0);

	useEffect(() => {
		const unsubscribe = api.events.watchOne(eventId ?? "", (item) => {
			const queriedData = item ? [item] : [];
				
				setData(queriedData);
				
				setLoaded(true);
			});
		return () => {
			unsubscribe();
		};

	}, [eventId]);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const queriedData = await api.users.get(userInfo.uid);
				setInFoUser(queriedData ? [queriedData] : []);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	}, [userInfo.uid]);

	useEffect(() => {
		const fetchImages = async () => {
			try {
				const urls = await api.files.listUrls();
				setImageUrls(urls);
			} catch (error) {
				console.error('Error fetching images:', error);
			}
		};
		fetchImages();
	}, [reFreshImage]);

	const handleOpenShare = () => setOpenShare(true);
	const handleCloseShare = () => setOpenShare(false);

	if (loaded && data.length === 0) {
		return <NotAvailable kind="event" backTo="/events" backLabel="Go to Events" />;
	}

	return (
		<Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 0, md: 2 }, pb: 3 }}>
			{data.map((e) => (
				<Box key={e.eventId}>
					<CoverPhoto
						coverPhoto={e.coverPhoto}
						title={e.title}
						location={e.location}
						startDate={e.startDate}
						startTime={e.startTime}
						eventId={e.eventId}
						endDate={e.endDate}
						endTime={e.endTime}
						topic={e.topic}
						ageRage={e.ageRage}
						interest={e.interest}
						owner={e.owner}
						handleOpenShare={handleOpenShare}
						details={e.details}
						status={e.status}
						imageUrls={imageUrls}
						handleReFreshImage={() => setReFreshImage(pre => pre + 1)}
					/>
					<ShareCard
						openShare={openShare}
						handleCloseShare={handleCloseShare}
						friendList={inFoUser.find((user) => user.friendList)?.friendList ?? []}
						eventId={e.eventId}
						imageUrls={imageUrls}
						owner={e.owner}
					/>
					<Box
						sx={{
							mt: 2,
							px: { xs: 1, md: 0 },
							display: "grid",
							gap: 2,
							alignItems: "start",
							gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(0, 1fr)" },
						}}
					>
						<DetailCard details={e.details} eventId={e.eventId} />
						<Stack spacing={2}>
							<Host hostId={e.owner} />
							<InterestedContainer interestedPeople={e.interest} />
						</Stack>
					</Box>
				</Box>
			))}
		</Box>
	);
}
