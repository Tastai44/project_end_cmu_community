import { ChangeEvent, Ref } from "react";
import SearchIcon from "@mui/icons-material/Search";
import { styled, alpha, InputBase, Box } from "@mui/material";

export const Search = styled("div")(({ theme }) => ({
    position: "relative",
    borderRadius: theme.shape.borderRadius,
    backgroundColor: alpha(theme.palette.common.white, 0.15),
    "&:hover": {
        backgroundColor: alpha(theme.palette.common.white, 0.25),
    },
    marginLeft: 0,
    width: "100%",
    [theme.breakpoints.up("sm")]: {
        marginLeft: theme.spacing(1),
        width: "auto",
    },
}));

export const SearchIconWrapper = styled("div")(({ theme }) => ({
    padding: theme.spacing(0, 2),
    height: "100%",
    position: "absolute",
    pointerEvents: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
}));

export const StyledInputBase = styled(InputBase)(({ theme }) => ({
    color: "inherit",
    "& .MuiInputBase-input": {
        padding: theme.spacing(1, 1, 1, 0),
        paddingLeft: `calc(1em + ${theme.spacing(4)})`,
        transition: theme.transitions.create("width"),
        width: "100%",
        [theme.breakpoints.up("md")]: {
            width: "100%",
        },
    },
}));

interface IData {
    searchValue: string;
    handleSearch: (event: ChangeEvent<HTMLInputElement>) => void;
    backgroupColor: string;
    inputRef?: Ref<HTMLInputElement>;
    /** What is being searched; read out by screen readers and shown as the placeholder. */
    label?: string;
}
export default function SearchBar(props: IData) {
    return (
        <Box sx={{ width: "100%" }}>
            <Search
                sx={{
                    backgroundColor: `${props.backgroupColor}`,
                    m: 1,
                    "&:hover": { backgroundColor: "var(--app-surface-strong)" },
                    width: "auto",
                    flexGrow: 1,
                    color: "text.primary",
                    borderRadius: "999px"
                }}
            >
                <SearchIconWrapper>
                    <SearchIcon color="inherit" sx={{ color: "var(--app-text-secondary)" }} />
                </SearchIconWrapper>
                <StyledInputBase
                    sx={{ width: "100%" }}
                    placeholder={`${props.label ?? "Search"}…`}
                    inputProps={{ "aria-label": props.label ?? "Search" }}
                    onChange={props.handleSearch}
                    value={props.searchValue}
                    inputRef={props.inputRef}
                />
            </Search>
        </Box>
    );
}
