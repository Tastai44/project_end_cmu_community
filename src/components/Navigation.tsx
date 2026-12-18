import { useEffect, useState, MouseEvent, forwardRef } from "react";
import { Box, AppBar, Toolbar, IconButton, IconButtonProps, Badge, Avatar, Tooltip, Typography } from "@mui/material";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import SearchIcon from "@mui/icons-material/Search";
import Logo from "/images/logoCmu.png";
import { NavLink, useNavigate } from "react-router-dom";
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import { User } from "../interface/User";
import UserMenu from "./TopBar/UserMenu";
import NotificationList from "./TopBar/NotificationList";
import PageIcons from "./TopBar/PageIcons";
import SearchContent from "./TopBar/SearchContent";
import { IGroupMessageNoti, IMessageNoti, INoti } from "../interface/Notification";
import MessageNoti from "./TopBar/MessageNoti";
import { IGroup } from "../interface/Group";
import SmallMenu from "./TopBar/SmallMenu";
import ChatLists from "./TopBar/ChatLists";
import BottomNav from "./Layout/BottomNav";
import { api } from "../data";
import { useAuth } from "../auth/AuthContext";
import PopupAlert from "./PopupAlert";

export default function Navigation() {
	const navigate = useNavigate();
	const { signOut } = useAuth();
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const [openSearch, setOpenSearch] = useState<boolean>(false);
	const [openMessageNoti, setOpenMessageNoti] = useState<null | HTMLElement>(null);
	const isMessageMenuOpen = Boolean(openMessageNoti);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [mobileMoreAnchorEl, setMobileMoreAnchorEl] =
		useState<null | HTMLElement>(null);
	const isMenuOpen = Boolean(anchorEl);
	const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const [notifications, setNotifications] = useState<INoti[]>();
	const [messageNoti, setMessageNoti] = useState<IMessageNoti[]>();
	const [groupMessageNoti, setGroupMessageNoti] = useState<IGroupMessageNoti[]>();
	const [messageNumber, setMessageNumber] = useState(0);
	const [groupData, setGroupData] = useState<IGroup[]>([]);
	const [openMenu, setOpenMenu] = useState(false);
	const [openChatList, setOpenChatList] = useState(false);
	const IsAdmin = inFoUser.some((user) => user.userRole === "admin");
	const [imageUrls, setImageUrls] = useState<string[]>([]);
	const [refreshImage, setRefreshImage] = useState(0);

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
	}, [refreshImage]);

	useEffect(() => {
		const unsubscribe = api.groups.watch({ member: userInfo.uid }, (queriedData) => {
				setGroupData(queriedData);
			});
		return () => {
			unsubscribe();
		};
	}, [userInfo.uid]);

	useEffect(() => {
		const unsubscribe = api.users.watchOne(userInfo.uid, (user) => setInFoUser(user ? [user] : []));
		return () => {
			unsubscribe();
		};
	}, [userInfo.uid]);

	useEffect(() => {
		const unsubscribe = api.notifications.watch({ receiverId: userInfo.uid }, (queriedData) => {
				setNotifications(queriedData);
			});
		return () => {
			unsubscribe();
		};
	}, [userInfo.uid]);

	useEffect(() => {
		const unsubscribe = api.messageNotifications.watch({ receiverId: userInfo.uid }, (queriedData) => {
				setMessageNoti(queriedData);
			});
		return () => {
			unsubscribe();
		};
	}, [userInfo.uid]);

	useEffect(() => {
		if (groupData.flatMap((group) => group.members).length !== 0) {
			const unsubscribe = api.groupMessageNotifications.watch({ receiverId: userInfo.uid }, (queriedData) => {
					setGroupMessageNoti(queriedData);
				});
			return () => {
				unsubscribe();
			};
		}
	}, [groupData, userInfo.uid]);

	useEffect(() => {
		const messageNumber = messageNoti?.filter((messNoti) => !messNoti.isRead).length;
		const groupMessageNumber: number | undefined = groupMessageNoti?.filter((messNoti) => !messNoti.isRead && messNoti.senderId != userInfo.uid).length;
		setMessageNumber((messageNumber ? messageNumber : 0) + (groupMessageNumber ? groupMessageNumber : 0));
	}, [groupMessageNoti, messageNoti, userInfo.uid]);

	const handleOpenSearch = () => {
		setOpenSearch(true);
	};
	const handleCloseSearch = () => {
		setOpenSearch(false);
	};

	const handleLogout = async () => {
		try {
			await signOut();
		} catch (error) {
			console.error("Error signing out: ", error);
			PopupAlert("Couldn't log out. Please try again.", "error");
		}
		navigate("/login");
	};

	const handleProfileMenuOpen = (event: MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
	};

	const handleMobileMenuClose = () => {
		setMobileMoreAnchorEl(null);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
		handleMobileMenuClose();
	};

	const handleMobileMenuOpen = (event: MouseEvent<HTMLElement>) => {
		setMobileMoreAnchorEl(event.currentTarget);
	};

	const handleOpenMessageNoti = (event: MouseEvent<HTMLElement>) => {
		setOpenMessageNoti(event.currentTarget);
	};
	const handleCloseMessageNoti = () => {
		setOpenMessageNoti(null);
	};

	const handleOpenMenu = () => {
		setOpenMenu(!openMenu);
	};

	const handleOpenChatList = () => {
		setOpenChatList(true);
	};
	const handleCloseChatList = () => {
		setOpenChatList(false);
	};

	const menuId = "primary-search-account-menu";
	const renderMenu = (
		<UserMenu
			anchorEl={anchorEl}
			menuId={menuId}
			isMenuOpen={isMenuOpen}
			inFoUser={inFoUser}
			userId={userInfo.uid ?? ""}
			imageUrls={imageUrls}
			handleMenuClose={handleMenuClose}
			handleLogout={handleLogout}
		/>
	);

	const mobileMenuId = "primary-search-account-menu-mobile";
	const renderMobileMenu = (
		<NotificationList
			mobileMoreAnchorEl={mobileMoreAnchorEl}
			mobileMenuId={mobileMenuId}
			isMobileMenuOpen={isMobileMenuOpen}
			notifications={notifications ?? []}
			imageUrls={imageUrls}
			handleMobileMenuClose={handleMobileMenuClose}
			handleRefreshImage={() => setRefreshImage(pre => pre + 1)}
		/>
	);

	const messageNotiList = "primary-message-account-menu-mobile";
	const renderMessageNoti = (
		<MessageNoti
			openMessageNoti={openMessageNoti}
			messageNotiList={messageNotiList}
			isMessageMenuOpen={isMessageMenuOpen}
			messageNoti={messageNoti ?? []}
			groupMessageNoti={groupMessageNoti ?? []}
			imageUrls={imageUrls}
			handleCloseMessageNoti={handleCloseMessageNoti}
			owner={userInfo.uid ?? ''}
		/>
	);

	const renderSmallScreenMenu = (
		<SmallMenu
			openMenu={openMenu}
			inFoUser={inFoUser}
			userId={userInfo.uid ?? ""}
			IsAdmin={IsAdmin}
			handleOpenMenu={handleOpenMenu}
			handleLogout={handleLogout}

		/>
	);

	const rederChatLists = (
		<ChatLists
			openChatList={openChatList}
			handleCloseChatList={handleCloseChatList}
		/>
	);

	// Same rule as NotificationList: your own actions are never shown, so don't count them.
	const unreadNotifications = notifications?.filter(
		(noti) => !noti.isRead && noti.status !== "Private" && noti.actionBy !== userInfo.uid
	).length;
	const profilePhoto = imageUrls.find((item) => item.includes(inFoUser[0]?.profilePhoto ?? ""));

	return (
		<>
			<SearchContent
				openSearchBar={openSearch}
				handleCloseSearchBar={handleCloseSearch}
				inFoUser={inFoUser}
			/>
			<AppBar position="fixed">
				<Toolbar disableGutters sx={{ minHeight: { xs: 56 }, px: { xs: 1, sm: 2 }, gap: 1 }}>
					{/* Left: logo + search */}
					<Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: { md: "1 1 0" }, minWidth: 0 }}>
						<NavLink to="/" aria-label="CMU Explore home" style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 999 }}>
							<Avatar alt="" src={Logo} sx={{ width: 40, height: 40 }} />
							<Typography
								component="span"
								sx={{ display: { xs: "block", md: "none" }, "@media (max-width: 400px)": { display: "none" }, fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", color: "primary.main", whiteSpace: "nowrap" }}
							>
								CMU Explore
							</Typography>
						</NavLink>
						<Box
							component="button"
							type="button"
							onClick={handleOpenSearch}
							sx={{
								display: { xs: "none", md: "flex" },
								alignItems: "center",
								gap: 1,
								height: 40,
								px: 1.5,
								width: { md: 200, lg: 240 },
								border: 0,
								borderRadius: "999px",
								cursor: "pointer",
								bgcolor: "var(--app-surface)",
								color: "text.secondary",
								font: "inherit",
								fontSize: 15,
								"&:hover": { bgcolor: "var(--app-surface-strong)" },
							}}
						>
							<SearchIcon fontSize="small" />
							Search CMU Explore
						</Box>
					</Box>

					{/* Middle: page tabs (md and up) */}
					<Box sx={{ display: "flex", justifyContent: "center", flex: { xs: "1 1 auto", md: "0 1 auto" } }}>
						<PageIcons userId={userInfo.uid} IsAdmin={IsAdmin} />
					</Box>

					{/* Right: actions */}
					<Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1, flex: { md: "1 1 0" } }}>
						<Tooltip title="Search">
							<TopBarButton sx={{ display: { xs: "inline-flex", md: "none" } }} onClick={handleOpenSearch} aria-label="Search">
								<SearchIcon />
							</TopBarButton>
						</Tooltip>
						<Tooltip title="Chats">
							<TopBarButton sx={{ display: { xs: "inline-flex", md: "none" } }} onClick={handleOpenChatList} aria-label="Chat lists">
								<ChatOutlinedIcon />
							</TopBarButton>
						</Tooltip>
						<Tooltip title="Messages">
							<TopBarButton
								aria-label="Messages"
								aria-controls={messageNotiList}
								aria-haspopup="true"
								onClick={handleOpenMessageNoti}
							>
								<Badge badgeContent={messageNumber} color="error">
									<ForumRoundedIcon />
								</Badge>
							</TopBarButton>
						</Tooltip>
						<Tooltip title="Notifications">
							<TopBarButton
								aria-label="Notifications"
								aria-controls={mobileMenuId}
								aria-haspopup="true"
								onClick={handleMobileMenuOpen}
							>
								<Badge badgeContent={unreadNotifications} color="error">
									<NotificationsRoundedIcon />
								</Badge>
							</TopBarButton>
						</Tooltip>
						<Tooltip title="Account">
							<IconButton
								size="small"
								aria-label="Account"
								aria-controls={menuId}
								aria-haspopup="true"
								onClick={handleProfileMenuOpen}
								sx={{ display: { xs: "none", md: "inline-flex" }, p: 0 }}
							>
								<Avatar alt="Profile" src={profilePhoto} sx={{ width: 40, height: 40 }} />
							</IconButton>
						</Tooltip>
					</Box>
				</Toolbar>
			</AppBar>
			{renderMobileMenu}
			{renderMenu}
			{renderMessageNoti}
			{renderSmallScreenMenu}
			{rederChatLists}
			<BottomNav uid={userInfo.uid} menuOpen={openMenu} onOpenMenu={handleOpenMenu} />
		</>
	);
}

/** Round grey action button used on the right side of the top bar (forwards its ref so Tooltip works). */
const TopBarButton = forwardRef<HTMLButtonElement, IconButtonProps>(function TopBarButton({ sx, ...rest }, ref) {
	return (
		<IconButton
			ref={ref}
			{...rest}
			sx={[
				{
					width: 40,
					height: 40,
					color: "text.primary",
					bgcolor: "var(--app-surface-strong)",
					"&:hover": { bgcolor: "var(--app-divider)" },
				},
				...(Array.isArray(sx) ? sx : [sx]),
			]}
		/>
	);
});
