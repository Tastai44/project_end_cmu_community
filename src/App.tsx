import { useState, useEffect, lazy, Suspense, ReactNode } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Box, Fab, Zoom } from "@mui/material";
import { styled } from "@mui/material/styles";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import HomeFeed from "./pages/HomeFeed";
import LeftSide from "./components/LeftSide";
import RightContainer from "./components/RightSide/RightContainer";
import { AppShell, FeedLayout, PageContainer } from "./components/Layout/AppShell";
import ProfileLayout from "./components/Layout/ProfileLayout";
import AdminOnly from "./components/Layout/AdminOnly";
import { pageTitle } from "./helper/pageTitle";
import { PageLoader } from "./components/ui";

// Home is where people land, so it ships in the main bundle; every other page downloads on first visit.
const Members = lazy(() => import("./pages/Members"));
const Topics = lazy(() => import("./pages/Topics"));
const Groups = lazy(() => import("./pages/Group/Groups"));
const Events = lazy(() => import("./pages/Events/Events"));
const Blog = lazy(() => import("./pages/Profile/Blog"));
const AboutMe = lazy(() => import("./pages/Profile/AboutMe"));
const Friends = lazy(() => import("./pages/Profile/Friends"));
const Collections = lazy(() => import("./pages/Profile/Collections"));
const EventDetail = lazy(() => import("./pages/Events/EventDetail"));
const GroupDetails = lazy(() => import("./pages/Group/GroupDetails"));
const Login = lazy(() => import("./pages/Login"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const ReportContent = lazy(() => import("./pages/ReportContent"));
const Hashtag = lazy(() => import("./pages/Hashtag/Hashtag"));
const Saved = lazy(() => import("./pages/Saved"));
const Memories = lazy(() => import("./pages/Memories"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Messages = lazy(() => import("./pages/Messages"));
const Search = lazy(() => import("./pages/Search"));
const Settings = lazy(() => import("./pages/Settings"));

/** Shows a loader in the content area (the top bar and sidebars stay) while a page's code downloads. */
const Lazy = ({ children }: { children: ReactNode }) => <Suspense fallback={<PageLoader />}>{children}</Suspense>;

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
				<Lazy>{page}</Lazy>
			</FeedLayout>
		</AppShell>
	);
	const profile = (page: JSX.Element) => (
		<AppShell>
			<ProfileLayout><Lazy>{page}</Lazy></ProfileLayout>
		</AppShell>
	);
	const page = (content: JSX.Element) => (
		<AppShell>
			<PageContainer><Lazy>{content}</Lazy></PageContainer>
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
				<Route path={"/login"} element={<Box sx={publicPage}><Lazy><Login /></Lazy></Box>} />
				<Route path={"/reset-password"} element={<Box sx={publicPage}><Lazy><ResetPassword /></Lazy></Box>} />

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

				<Route path={"/eventsDetail/:eventId"} element={<AppShell><Lazy><EventDetail /></Lazy></AppShell>} />
				<Route path={"/groupDetail/:groupId"} element={<AppShell><Lazy><GroupDetails /></Lazy></AppShell>} />

				{/* Unknown URLs go home instead of rendering a blank page. */}
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</>
	);
}

export default App;
