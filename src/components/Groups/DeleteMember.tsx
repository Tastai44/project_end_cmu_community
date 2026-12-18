import { ChangeEvent, useEffect, useState } from "react";
import { DataGrid, GridColDef, GridRowId } from "@mui/x-data-grid";
import { styleTable } from "../../utils/styleBox";
import { Avatar, Button, Typography, Divider, Box } from "@mui/material";
import PopupAlert from "../PopupAlert";
import SearchBar from "../../helper/SearchBar";
import { User } from "../../interface/User";
import { api } from "../../data";

const columns: GridColDef[] = [
	{ field: "id", headerName: "ID", flex: 1 },
	{ field: "uid" },
	{
		field: "profilePhoto",
		headerName: "Profile Photo",
		renderCell: (params) => (
			<Avatar
				src={params.value}
				alt={`Profile of ${params.row.username}`}
				style={{ width: "50px", height: "50px" }}
			/>
		),
		width: 150,
		flex: 1,
	},
	{
		field: "username",
		headerName: "Full Name",
		width: 150,
		flex: 1,
	},
];

interface IData {
	members: string[];
	imageUrls: string[];
	gId: string;
	/** The host can't remove themselves, so they aren't listed. */
	hostId: string;
}
interface IFunction {
	handleCloseDelete: () => void;
}

export default function DeleteMember(props: IData & IFunction) {
	const [searchValue, setValue] = useState("");
	const [inFoUser, setInFoUser] = useState<User[]>([]);
	const rows = props.members.filter((uid) => uid !== props.hostId).map((row, index) => {
		const matchingUser = inFoUser.find((user) => user.uid === row);
		const username = matchingUser ? `${matchingUser.firstName} ${matchingUser.lastName}` : '';
		const profilePhoto = props.imageUrls.find((item) => item.includes(matchingUser?.profilePhoto ?? ''));

		return {
			id: `${row}_${index}`,
			uid: row,
			username: username,
			profilePhoto: profilePhoto
		};
	});

	const [selectedRows, setSelectedRows] = useState<GridRowId[]>([]);

	useEffect(() => {
		const unsubscribe = api.users.watch({ uids: props.members }, (queriedData) => {
				setInFoUser(queriedData);
			});
		return () => {
			unsubscribe();
		};
	}, [props.members]);

	const handleSelectionModelChange = (selectionModel: GridRowId[]) => {
		setSelectedRows(selectionModel);
	};

	const DeleteMember = () => {
		const filteredData = rows.filter((row) => !selectedRows.includes(row.id));
		api.groups.update(props.gId, {
			members: [props.hostId, ...filteredData.map((m) => m.uid)],
		})
			.then(() => {
				PopupAlert("Deleted member(s) successfully", "success");
			})
			.catch((error) => {
				console.error("Error adding likes: ", error);
				PopupAlert("Couldn't remove members. Please try again.", "error");
			});
	};

	const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
		const value = event.target.value;
		setValue(value);
	};

	return (
		<Box sx={styleTable}>
			<Box
				sx={{
					color: "var(--app-text)",
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					mb: 1
				}}
			>
				<Typography id="modal-modal-title" variant="h5" sx={{ color: "var(--app-text)" }}>
					Delete Members
				</Typography>
				<SearchBar
					searchValue={searchValue}
					handleSearch={handleSearch}
					label="Search members"
					backgroupColor={'var(--app-surface)'}
				/>
			</Box>
			<Divider sx={{ background: "var(--app-divider)", mb: 1 }} />
			<DataGrid
				rows={rows}
				columns={columns}
				rowSelectionModel={selectedRows}
				onRowSelectionModelChange={handleSelectionModelChange}
				initialState={{
					pagination: {
						paginationModel: {
							pageSize: 5,
						},
					},
					columns: {
						columnVisibilityModel: {
							id: false,
							uid: false,
						},
					},
				}}
				pageSizeOptions={[5]}
				checkboxSelection
				disableRowSelectionOnClick
			/>
			<Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 1 }}>
				<Button
					sx={{
						backgroundColor: "var(--app-surface-strong)",
						color: "var(--app-text)",
						"&:hover": { backgroundColor: "var(--app-divider)" },
					}}
					onClick={props.handleCloseDelete}
				>
					Cancel
				</Button>
				<Button
					onClick={DeleteMember}
					sx={{
						backgroundColor: "primary.main",
						color: "primary.contrastText",
						"&:hover": { backgroundColor: "primary.dark" },
					}}
				>
					Delete
				</Button>
			</Box>
		</Box>
	);
}
