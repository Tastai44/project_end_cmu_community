import { useState, useRef, ChangeEvent } from "react";
import {
	FormControl,
	IconButton,
	ImageList,
	ImageListItem,
	InputLabel,
	MenuItem,
	Select,
	SelectChangeEvent,
} from "@mui/material";
import CancelIcon from "@mui/icons-material/Cancel";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import LockIcon from "@mui/icons-material/Lock";
import PublicIcon from "@mui/icons-material/Public";

import { styleBox } from "../../utils/styleBox";
import PopupAlert from "../PopupAlert";
import AddAPhotoIcon from '@mui/icons-material/AddAPhoto';
import { heic2any } from "../../helper/heic";
import { removeSpacesBetweenWords } from "../Profile/ProfileInfo";
import Loading from "../Loading";
import { validExtensions } from "../../helper/ImageLastName";
import { resizeImage } from "../Functions/ResizeImage";
import { api } from "../../data";
import { FormActions, FormHeader } from "../ui";

interface Ihandle {
	closeEdit: () => void;
	handleReFreshImage: () => void;
	imageUrls: string[];
}
interface IData {
	gId: string;
	groupName: string;
	status: string;
	details: string;
	coverPhoto: string;
}

export default function EditGroup(props: IData & Ihandle) {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const [status, setStatus] = useState(props.status);
	const initialState = {
		gId: props.gId,
		groupName: props.groupName,
		status: props.status,
		details: props.details,
		coverPhoto: props.coverPhoto,
	};
	const [group, setGroup] = useState<IData>(initialState);
	const [oldPicture, setOldPicture] = useState<string>(props.coverPhoto);
	const [previewImages, setPreviewImages] = useState<string>('');
	const [openLoading, setLopenLoading] = useState(false);
	const [imageUpload, setImageUpload] = useState<File | null>(null);

	const handleUpload = async () => {
		if (imageUpload == null) return;
		const resizedImage = await resizeImage(imageUpload, 800, 600);
		const fileName = removeSpacesBetweenWords(imageUpload.name);
		api.files.upload(`group_${userInfo.uid}${fileName}`, resizedImage).then(() => {
			props.handleReFreshImage();
		});
	};

	const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
		setLopenLoading(true);
		const fileInput = event.target;
		const fileName = fileInput.value;
		const fileNameExt = fileName.substr(fileName.lastIndexOf('.') + 1);
		const reader = new FileReader();
		const isExtensionValid = validExtensions.includes(fileNameExt.toLowerCase());

		if (fileNameExt === 'heic' || fileNameExt === 'HEIC') {
			const blob = fileInput.files?.[0];
			try {
				if (blob) {
					const resultBlob = await heic2any({ blob, toType: 'image/jpg' }) as BlobPart;
					const file = new File([resultBlob], `${event.target.files?.[0].name.split('.')[0]}.jpg`, {
						type: 'image/jpeg',
						lastModified: new Date().getTime(),
					});
					setImageUpload(file);
					reader.onloadend = () => {
						setPreviewImages(reader.result as string);
					};
					reader.readAsDataURL(file);
				}
			} catch (error) {
				console.error(error);
				PopupAlert("Couldn't read that photo. Try a JPG or PNG.", "error");
			}
		} else if (isExtensionValid) {
			const selectedFile = event.target.files?.[0];
			if (selectedFile) {
				reader.onloadend = () => {
					setPreviewImages(reader.result as string);
				};
				reader.readAsDataURL(selectedFile);
				setImageUpload(selectedFile);
			}
		} else {
			PopupAlert("Sorry, this website can only upload picture", "warning");
		}
		setLopenLoading(false);
	};

	const handleUploadClick = () => {
		if (fileInputRef.current) {
			fileInputRef.current.click();
		}
	};

	const handleClearImage = () => {
		setPreviewImages('');
		setOldPicture('NoPhoto');
	};

	const handleChange = (event: SelectChangeEvent) => {
		setStatus(event.target.value as string);
	};

	const clearState = () => {
		setGroup({ ...initialState });
		handleClearImage();
	};

	const handleChangeGroup = (
		event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = event.target;
		setGroup((prevGroup) => ({
			...prevGroup,
			[name]: value,
		}));
	};

	const handleEditGroup = () => {
		setLopenLoading(true);
		const updatedGroup = {
			gId: props.gId,
			hostId: userInfo.uid,
			groupName: group.groupName,
			status: status,
			details: group.details,
			// Same name handleUpload stores the file under.
			coverPhoto: imageUpload !== null ? `group_${userInfo.uid}${removeSpacesBetweenWords(imageUpload.name)}` : props.coverPhoto,
			updateAt: new Date().toLocaleString(),
		};

		if (imageUpload) {
			handleUpload();
		}

		try {
			api.groups.get(props.gId)
				.then(async (docSnap) => {
					if (docSnap && docSnap.hostId === userInfo.uid) {
						await api.groups.update(props.gId, updatedGroup);
						// Posts keep a copy of the group name; keep them in sync after a rename.
						if (updatedGroup.groupName && updatedGroup.groupName !== docSnap.groupName) {
							const groupPosts = await api.posts.list({ groupId: props.gId });
							await Promise.all(groupPosts.map((post) => api.posts.update(post.id, { groupName: updatedGroup.groupName })));
						}
						clearState();
						props.closeEdit();
						PopupAlert("Group edited successfully", "success");
						setLopenLoading(false);
					} else {
						PopupAlert("Only the group host can edit this group", "warning");
						setLopenLoading(false);
					}
				})
				.catch((error) => {
					console.error("Error fetching post: ", error);
					PopupAlert("Couldn't save the group. Please try again.", "error");
					setLopenLoading(false);
				});
		} catch (error) {
			console.error("Error updating post: ", error);
		}
	};

	return (
		<div style={{ color: "var(--app-text)" }}>
			<Loading
				openLoading={openLoading}
			/>
			<Box sx={styleBox} role="dialog" aria-labelledby="edit-group-title">
				<FormHeader id="edit-group-title" title="Edit group" onClose={props.closeEdit} />
				<Box sx={{ mt: 1 }}>
					<TextField
						sx={{ width: "100%" }}
						label="Group name"
						required
						variant="outlined"
						name="groupName"
						onChange={handleChangeGroup}
						value={group.groupName}
					/>

					<Box sx={{ display: "flex", gap: 1, mt: 1, mb: 1 }}>
						<FormControl sx={{ width: "100%" }}>
							<InputLabel id="demo-simple-select">Status</InputLabel>
							<Select
								label="Status"
								labelId="demo-simple-select-label"
								id="demo-simple-select"
								value={status}
								onChange={handleChange}
							>
								<MenuItem value={"Private"}>
									<Box
										sx={{
											display: "flex",
											alignContent: "end",
											gap: 0.5,
										}}
									>
										<LockIcon /> Private
									</Box>
								</MenuItem>
								<MenuItem value={"Public"}>
									<Box
										sx={{
											display: "flex",
											alignContent: "end",
											gap: 0.5,
										}}
									>
										<PublicIcon /> Public
									</Box>
								</MenuItem>
							</Select>
						</FormControl>
					</Box>

					<TextField
						sx={{ width: "100%", mb: 1 }}
						label="Description"
						minRows={3}
						variant="outlined"
						multiline
						name="details"
						onChange={handleChangeGroup}
						value={group.details}
					/>
					<FormControl
						sx={{ width: "100%", mb: 1 }}
						variant="outlined"
						onClick={handleUploadClick}
					>
						<input
							type="file"
							ref={fileInputRef}
							onChange={handleFileChange}
							multiple
							hidden
							accept="*"
						/>

						<Box sx={{
							p: 1, display: "flex", justifyContent: "center", textAlign: "center",
							cursor: "pointer", "&:hover": { backgroundColor: "var(--app-surface)" },
							border: "1px solid var(--app-divider)", borderRadius: "5px"
						}}>
							<Box sx={{ flexDirection: "column" }}>
								<Box>
									<AddAPhotoIcon />
								</Box>
								<Box>
									Add cover photo
								</Box>
							</Box>

						</Box>
					</FormControl>
				</Box>
				{previewImages == "" ? (
					<Box>
						<Box sx={{ display: "flex", justifyContent: "flex-end" }}>
							<IconButton aria-label="Remove photo" onClick={handleClearImage}>
								<CancelIcon />
							</IconButton>
						</Box>
						<ImageList
							sx={{ width: "100%", height: "auto", maxHeight: "400px" }}
							cols={1}
							rowHeight={160}
						>
							<ImageListItem>
								<img src={props.imageUrls.find((item) => item.includes(oldPicture))} alt="Cover photo" loading="lazy" />
							</ImageListItem>
						</ImageList>
					</Box>
				) : (
					<Box>
						<Box sx={{ display: "flex", justifyContent: "flex-end" }}>
							<IconButton aria-label="Remove photo" onClick={handleClearImage}>
								<CancelIcon />
							</IconButton>
						</Box>
						<ImageList
							sx={{ width: "100%", height: "auto", maxHeight: "400px" }}
							cols={1}
							rowHeight={160}
						>
							<ImageListItem>
								<img src={previewImages} alt="Cover photo" loading="lazy" />
							</ImageListItem>
						</ImageList>
					</Box>
				)}
				<FormActions
					onCancel={props.closeEdit}
					onSubmit={handleEditGroup}
					submitLabel="Save"
					busy={openLoading}
					missing={[
						...(group.groupName.trim() ? [] : ["a group name"]),
						...(status ? [] : ["who can see the group"]),
					]}
				/>
			</Box>
		</div>
	);
}
