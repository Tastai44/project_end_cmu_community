import { useState, ChangeEvent } from "react";
import { Box, Button, TextField } from "@mui/material";
import { styleBoxReport } from "../../utils/styleBox";
import PopupAlert from '../PopupAlert';
import { EventReport } from '../../interface/Event';
import { api } from "../../data";

interface IFunction {
	handleCloseReport: () => void;
}
interface IData {
	eventId: string;
}

export default function EventReportCard(props: IFunction & IData) {
	const userInfo = JSON.parse(localStorage.getItem("user") || "null");
	const initialEventState = {
		reportBy: "",
		eventId: "",
		reason: "",
		createAt: "",
	};
	const [reportEvent, setReportEvent] = useState<EventReport>(initialEventState);

	const clearState = () => {
		setReportEvent({ ...initialEventState });
	};
	const handleChangeReport = (
		event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = event.target;
		setReportEvent((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const submitPostReport = () => {
		const newReason = {
			reportBy: userInfo.uid,
			eventId: props.eventId,
			reason: reportEvent.reason,
			createAt: new Date().toLocaleString(),
		};
		api.events.addReport(props.eventId, newReason)
			.then(() => {
				clearState();
				PopupAlert("This event has been successfully reported", "success");
				props.handleCloseReport();
			})
			.catch((error) => {
				console.error("Error adding comment: ", error);
				PopupAlert("Couldn't send your report. Please try again.", "error");
			});
	};

	return (
		<Box sx={styleBoxReport}>
			<Box sx={{ display: "flex", mb: 1 }}>
				<Box
					id="modal-modal-title"
					sx={{ fontSize: "25px", fontWeight: "500", color: "var(--app-text)" }}
				>
					Report
				</Box>
			</Box>
			<TextField
				name='reason'
				label="Reasons"
				variant="outlined"
				multiline
				maxRows={3}
				sx={{ width: "100%" }}
				value={reportEvent.reason}
				onChange={handleChangeReport}
			/>
			<Box
				sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2 }}
			>
				<Button
					sx={{
						backgroundColor: "var(--app-surface-strong)",
						color: "var(--app-text)",
						"&:hover": { backgroundColor: "var(--app-divider)" },
					}}
					onClick={props.handleCloseReport}
				>
					Cancel
				</Button>
				<Button
					sx={{
						backgroundColor: "primary.main",
						color: "primary.contrastText",
						"&:hover": { backgroundColor: "primary.dark" },
					}}
					onClick={submitPostReport}
				>
					Send
				</Button>
			</Box>
		</Box>
	);
}
