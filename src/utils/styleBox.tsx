import { themeApp } from "./Theme";

export const styleCreatePost = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 400,
  maxHeight: "min(500px, calc(100vh - 32px))",
  overflowY: "auto",
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  bgcolor: "background.paper",
  color: "var(--app-text)",
  borderRadius: "10px",
  p: 4,
};

export const styleBoxPop = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: "100%",
  height: "100%",
  bgcolor: "background.default",
  color: "var(--app-text)",
  p: 0,
  borderRadius: 0,
  overflow: "auto",
};

export const styleBoxChat = {
  position: "fixed",
  right: { xs: 8, md: 80 },
  bottom: 0,
  width: { xs: "calc(100% - 16px)", sm: 340 },
  height: 455,
  borderRadius: "8px 8px 0 0",
  overflow: "hidden",
  boxShadow: "0 12px 28px 0 rgba(0, 0, 0, 0.2), 0 2px 4px 0 rgba(0, 0, 0, 0.1)",
  backgroundColor: "background.paper",
  color: "var(--app-text)",
  zIndex: 9999,
};

export const stylePreviewPhoto = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  bgcolor: "background.paper",
  color: "var(--app-text)",
  overflow: "auto",
  borderRadius: "10px",
};

export const styleBox = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 400,
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  maxHeight: 500,
  bgcolor: "background.paper",
  overflow: "auto",
  p: 4,
  borderRadius: "10px",
};

export const styleTable = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 500,
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  bgcolor: "background.paper",
  borderRadius: "10px",
  p: 2,
};

export const styleSearchBox = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 500,
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  bgcolor: "background.paper",
  borderRadius: "10px",
  color: "var(--app-text)",
  p: 2,
  height: 300,
};

export const styleBoxEmoji = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 400,
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  bgcolor: "var(--app-paper)",
  borderRadius: "10px",
  color: "var(--app-text)",
  p: 3,
  overflowY: "scroll",
  height: 400,
};

export const styleBoxReport = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 400,
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  borderRadius: "10px",
  boxShadow: 24,
  overflow: "auto",
  bgcolor: "background.paper",
  p: 4,
};

export const styleCommentBox = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 400,
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  bgcolor: "background.paper",
  color: "var(--app-text)",
  p: 3,
  overflow: "auto",
  borderRadius: "10px",
};

export const styleChatList = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 400,
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  bgcolor: "background.paper",
  color: "var(--app-text)",
  borderRadius: "10px",
};

export const styleEditProfile = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: 400,
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  bgcolor: "background.paper",
  borderRadius: "10px",
  p: 4,
};

export const stylePrivacyBox = {
  position: "absolute",
  top: "50%",
  left: "50%",
  width: 500,
  transform: "translate(-50%, -50%)",
  outline: "none",
  [themeApp.breakpoints.down("md")]: {
    width: 300,
  },
  bgcolor: "var(--app-paper)",
  borderRadius: "10px",
  p: 4,
};

export const styleLoading = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  "&:focus": {
    outline: "none",
  },
  "&:active": {
    boxShadow: "none",
  },
  textAlign: "center",
};