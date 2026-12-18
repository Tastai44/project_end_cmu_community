import { ChangeEvent, useEffect, useState } from "react";
import { Box, Button, Divider, TextField, Typography } from "@mui/material";
import { styleTable } from "../../utils/styleBox";
import { User } from "../../interface/User";
import Checkbox from "@mui/material/Checkbox";
import Autocomplete from "@mui/material/Autocomplete";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import PopupAlert from "../PopupAlert";
import { api } from "../../data";

interface IFunction {
	handleClose: () => void;
}

interface IData {
	gId: string;
	hostId: string;
	members: string[];
}

export default function AddMembers(props: IFunction & IData) {
	const [member, setMember] = useState<string[]>([]);
	const [users, setUsers] = useState<User[]>([]);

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

	const addParticipate = async (member: string[]) => {
		try {
			await api.groupMessages.addParticipants(props.gId, member);
		} catch (error) {
			console.error("Error updating participants:", error);
			PopupAlert("Couldn't add members. Please try again.", "error");
		}
	};

	const addMember = () => {
		const tmp = [...member].map((m) => JSON.parse(m));
		const tmp2 = tmp.map((m) => m.uid,);
		addParticipate(tmp2);
		api.groups.addMembers(props.gId, tmp2)
			.then(() => {
				PopupAlert("Added member(s) successfully", "success");
				props.handleClose();
			})
			.catch((error) => {
				console.error("Error adding likes: ", error);
				PopupAlert("Couldn't add members. Please try again.", "error");
			});
	};

	return (
		<div>
			<Box sx={styleTable}>
				<Box
					sx={{
						color: "var(--app-text)",
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						mb: 1,
					}}
				>
					<Typography
						id="modal-modal-title"
						variant="h5"
						sx={{ color: "var(--app-text)" }}
					>
						Add Members
					</Typography>
				</Box>
				<Divider sx={{ background: "var(--app-divider)" }} />
				<Box sx={{ display: "flex", gap: 1, mt: 1, mb: 1 }}>
					<Autocomplete
						multiple
						value={member}
						onChange={handleAddMember}
						id="checkboxes-tags-demo"
						options={users
							.filter(
								(user) =>
									!props.members.some((member) => member === user.uid) && (user.uid !== props.hostId)
							)
							.map((e) => JSON.stringify(e))}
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
						style={{ width: 500 }}
						renderInput={(params) => (
							<TextField {...params} label="Members" placeholder="Members" />
						)}
					/>
				</Box>
				<Box
					sx={{ mt: 1, display: "flex", justifyContent: "flex-end", gap: 1 }}
				>
					<Button
						sx={{
							backgroundColor: "var(--app-surface-strong)",
							color: "var(--app-text)",
							"&:hover": { backgroundColor: "var(--app-divider)" },
						}}
						onClick={props.handleClose}
					>
						Cancel
					</Button>
					<Button
						sx={{
							backgroundColor: "primary.main",
							color: "primary.contrastText",
							"&:hover": { backgroundColor: "primary.dark" },
						}}
						onClick={addMember}
						type="submit"
					>
						Add
					</Button>
				</Box>
			</Box>
		</div>
	);
}
