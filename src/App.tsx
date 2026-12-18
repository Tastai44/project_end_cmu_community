import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Box, Fab, Zoom } from "@mui/material";
import { styled } from "@mui/material/styles";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import HomeFeed from "./pages/HomeFeed";
import Members from "./pages/Members";
import Topics from "./pages/Topics";
import Groups from "./pages/Group/Groups";
import Events from "./pages/Events/Events";
import Blog from "./pages/Profile/Blog";
import AboutMe from "./pages/Profile/AboutMe";
import Friends from "./pages/Profile/Friends";
import Collections from "./pages/Profile/Collections";
import EventDetail from "./pages/Events/EventDetail";
import GroupDetails from "./pages/Group/GroupDetails";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import ReportContent from "./pages/ReportContent";
import Hashtag from "./pages/Hashtag/Hashtag";
import Saved from "./pages/Saved";
import Memories from "./pages/Memories";
import Notifications from "./pages/Notifications";
import Messages from "./pages/Messages";
import Search from "./pages/Search";
import Settings from "./pages/Settings";
import LeftSide from "./components/LeftSide";
import RightContainer from "./components/RightSide/RightContainer";
import { AppShell, FeedLayout, PageContainer } from "./components/Layout/AppShell";
import ProfileLayout from "./components/Layout/ProfileLayout";
import AdminOnly from "./components/Layout/AdminOnly";
import { pageTitle } from "./helper/pageTitle";

export const Item = styled(Box)(({ theme }) => ({
	...theme.typography.body2,
	padding: theme.spacing(1),
	color: theme.palette.text.secondary,
}));

const publicPage = { mx: { xs: 2, lg: 5 } };

function App() {
	const [isVisible, setIsVisible] = useState(false);
	const location = useLocation();
	useEffect(() => {
		document.title = pageTitle(location.pathname, location.search);
	}, [location.pathname, location.search]);
	useEffect(() => {
		function handleScroll() {
			setIsVisible(window.scrollY > 100);
		}
		window.addEventListener("scroll", handleScroll);
		return () => {
			window.removeEventListener("scroll", handleScroll);
		};
	}, []);

	const scrollUp = () => {
		window.scroll({ top: 0, behavior: "smooth" });
	};

	const feed = (page: JSX.Element, centerWidth?: number) => (
		<AppShell>
			<FeedLayout left={<LeftSide />} right={<RightContainer />} centerWidth={centerWidth}>
				{page}
			</FeedLayout>
		</AppShell>
	);
	const profile = (page: JSX.Element) => (
		<AppShell>
			<ProfileLayout>{page}</ProfileLayout>
		</AppShell>
	);
	const page = (content: JSX.Element) => (
		<AppShell>
			<PageContainer>{content}</PageContainer>
		</AppShell>
	);

	return (
		<>
			<Zoom in={isVisible}>
				<Fab
					size="small"
					color="primary"
					aria-label="Back to top"
					aria-hidden={!isVisible}
					tabIndex={isVisible ? 0 : -1}
					onClick={scrollUp}
					sx={{ position: "fixed", right: 16, bottom: { xs: 72, md: 16 }, zIndex: 100 }}
				>
					<KeyboardArrowUpIcon />
				</Fab>
			</Zoom>

			<Routes>
				<Route path={"/login"} element={<Box sx={publicPage}><Login /></Box>} />
				<Route path={"/reset-password"} element={<Box sx={publicPage}><ResetPassword /></Box>} />

				<Route path={"/"} element={feed(<HomeFeed />)} />
				<Route path={"/hashtag/:hashtag"} element={feed(<Hashtag />)} />
				<Route path={"/topics"} element={feed(<Topics />, 760)} />
				<Route path={"/groups"} element={feed(<Groups />, 760)} />
				<Route path={"/saved"} element={feed(<Saved />)} />
				<Route path={"/memories"} element={feed(<Memories />)} />
				<Route path={"/notifications"} element={feed(<Notifications />, 680)} />
				<Route path={"/messages"} element={feed(<Messages />, 680)} />
				<Route path={"/search"} element={feed(<Search />)} />
				<Route path={"/settings"} element={feed(<Settings />, 680)} />

				<Route path={"/members"} element={page(<Members />)} />
				<Route path={"/events"} element={page(<Events />)} />
				<Route path={"/report"} element={page(<AdminOnly><ReportContent /></AdminOnly>)} />

				<Route path={"/profileBlog/:userId"} element={profile(<Blog />)} />
				<Route path={"/aboutMe/:userId"} element={profile(<AboutMe />)} />
				<Route path={"/friends/:userId"} element={profile(<Friends />)} />
				<Route path={"/collections/:userId"} element={profile(<Collections />)} />

				<Route path={"/eventsDetail/:eventId"} element={<AppShell><EventDetail /></AppShell>} />
				<Route path={"/groupDetail/:groupId"} element={<AppShell><GroupDetails /></AppShell>} />

				{/* Unknown URLs go home instead of rendering a blank page. */}
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</>
	);
}

export default App;
