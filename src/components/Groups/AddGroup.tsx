import { useState, ChangeEvent, useRef, useEffect } from "react";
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
import { IGroup } from "../../interface/Group";
import { User } from "../../interface/User";
import { styleBox } from "../../utils/styleBox";
import Checkbox from '@mui/material/Checkbox';
import Autocomplete from '@mui/material/Autocomplete';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import PopupAlert from "../PopupAlert";
import AddAPhotoIcon from '@mui/icons-material/AddAPhoto';
import { heic2any } from "../../helper/heic";
import { removeSpacesBetweenWords } from "../Profile/ProfileInfo";
import Loading from "../Loading";
import { resizeImage } from "../Functions/ResizeImage";
import { validExtensions } from "../../helper/ImageLastName";
import { api, newId } from "../../data";
import { FormActions, FormHeader } from "../ui";

interface Ihandle {
	closeEdit: () => void;
}

export default function AddGroup({ closeEdit }: Ihandle) {
	const [member, setMember] = useState<string[]>([]);
	const [users, setUsers] = useState<User[]>([]);
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const [status, setStatus] = useState("");
	const [previewImages, setPreviewImages] = useState<string>('');
	const [openLoading, setLopenLoading] = useState(false);
	const [imageUpload, setImageUpload] = useState<File | null>(null);

	const initialState = {
		gId: "",
		hostId: "",
		groupName: "",
		members: [],
		status: "",
		details: "",
		coverPhoto: "",
		createAt: "",
	};
	const [group, setGroup] = useState<IGroup>(initialState);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const queriedData = await api.users.list();
				setUsers(queriedData);
			} catch (error) {
				console.error("Error fetching data:", error);
			}
		};
		fetchData();
	}, []);

	const handleAddMember = (
		_event: ChangeEvent<unknown>,
		newValue: string[]
	) => {
		setMember(newValue);
	};

	const handleUploadClick = () => {
		if (fileInputRef.current) {
			fileInputRef.current.click();
		}
	};

	const handleUpload = async () => {
		if (imageUpload == null) return;
		setLopenLoading(true);
		const resizedImage = await resizeImage(imageUpload, 800, 600);
		const fileName = removeSpacesBetweenWords(imageUpload.name);
		api.files.upload(`group_${userInfo.uid}${fileName}`, resizedImage).then(() => {
			createGroup(`group_${userInfo.uid}${fileName}`);
		});
	};

	const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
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
	};

	const handleClearImage = () => {
		setPreviewImages('');
	};

	const handleChange = (event: SelectChangeEvent) => {
		setStatus(event.target.value as string);
	};

	const clearState = () => {
		setGroup({ ...initialState });
		handleClearImage();
	};

	const handleChangeGroup = (
		event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = event.target;
		setGroup((prevGroup) => ({
			...prevGroup,
			[name]: value,
		}));
	};

	const createGroup = async (picPath: string) => {
		const tmp = [...member].map((m) => JSON.parse(m));
		const tmp2 = tmp.map((m) => m.uid);
		const newPost = {
			gId: "",
			hostId: userInfo.uid,
			groupName: group.groupName,
			members: [...tmp2, userInfo.uid],
			status: status,
			details: group.details,
			coverPhoto: removeSpacesBetweenWords(picPath),
			createAt: new Date().toLocaleString(),
			dateCreated: new Date().toISOString(),
		};

		try {
			const groupId = newId();
			const updatedPost = { ...newPost, gId: groupId };
			await api.groups.create( updatedPost);

			setGroup(updatedPost);
			clearState();
			PopupAlert("Group Successfully Added", "success");
			closeEdit();
			setLopenLoading(false);
		} catch (error) {
			console.error("Error adding post: ", error);
			PopupAlert("Couldn't create the group. Please try again.", "error");
		}
	};

	return (
		<div style={{ color: "var(--app-text)" }}>
			<Loading
				openLoading={openLoading}
			/>
			<Box sx={styleBox} role="dialog" aria-labelledby="create-group-title">
				<FormHeader id="create-group-title" title="Create group" onClose={closeEdit} />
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
						<Autocomplete
							multiple
							value={member}
							onChange={handleAddMember}
							id="checkboxes-tags-demo"
							options={users.filter((user) => user.uid !== userInfo.uid).map((e) => JSON.stringify(e))}
							disableCloseOnSelect
							getOptionLabel={(option) => {
								const temp = JSON.parse(option);
								return `${temp.firstName + " " + temp.lastName}`;
							}}
							renderOption={({ key, ...optionProps }, option, { selected }) => {
								const temp = JSON.parse(option);
								return (
									<li key={key} {...optionProps}>
										<Checkbox
											icon={<CheckBoxOutlineBlankIcon fontSize="small" />}
											checkedIcon={<CheckBoxIcon fontSize="small" />}
											checked={selected}
											style={{ marginRight: 8 }}
										/>
										{`${temp.firstName} ${temp.lastName}`}
									</li>
								);
							}}
							fullWidth
							renderInput={(params) => (
								<TextField {...params} label="Members" placeholder="Members" />
							)}
						/>

					</Box>

					<Box sx={{ display: "flex", gap: 1, mt: 1, mb: 1 }}>
						<FormControl sx={{ width: "100%" }}>
							<InputLabel id="create-group-privacy">Who can see it</InputLabel>
							<Select
								label="Who can see it"
								labelId="create-group-privacy"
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
						required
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
									{previewImages ? "Change cover photo" : "Add cover photo (required)"}
								</Box>
							</Box>

						</Box>
					</FormControl>
				</Box>
				{previewImages !== '' && (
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
					onCancel={closeEdit}
					onSubmit={handleUpload}
					submitLabel="Create group"
					busy={openLoading}
					missing={[
						...(group.groupName.trim() ? [] : ["a group name"]),
						...(status ? [] : ["who can see the group"]),
						...(group.details.trim() ? [] : ["a description"]),
						...(previewImages ? [] : ["a cover photo"]),
					]}
				/>
			</Box>
		</div>
	);
}
