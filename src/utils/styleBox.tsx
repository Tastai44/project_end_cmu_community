/**
 * Centered popup ("modal card") styles. All share one responsive base: never wider than the screen
 * (12px margin each side), never taller than it (content scrolls), less padding on phones.
 */
const modalCard = (width: number, padding: number | { xs: number; sm: number } = { xs: 2, sm: 3 }) => ({
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  outline: "none",
  width: `min(${width}px, calc(100vw - 24px))`,
  maxHeight: "calc(100dvh - 24px)",
  overflowY: "auto",
  bgcolor: "background.paper",
  color: "var(--app-text)",
  borderRadius: "12px",
  boxShadow: "var(--app-shadow-menu)",
  p: padding,
}) as const;

/** Create / edit post forms. */
export const styleCreatePost = modalCard(560);

/** Create / edit group and event forms. */
export const styleBox = modalCard(600);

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
  boxShadow: "var(--app-shadow-menu)",
  backgroundColor: "background.paper",
  color: "var(--app-text)",
  zIndex: 9999,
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

export const stylePreviewPhoto = {
  ...modalCard(720, 0),
  overflow: "auto",
};

/** Small pickers and lists (location, share, members). */
export const styleTable = modalCard(520, 2);

export const styleSearchBox = {
  ...modalCard(560, 2),
  minHeight: 300,
};

export const styleBoxEmoji = {
  ...modalCard(420),
  bgcolor: "var(--app-paper)",
  height: "min(420px, calc(100dvh - 24px))",
};

/** Confirmations and report forms. */
export const styleBoxReport = modalCard(420);

export const styleChatList = modalCard(440, 0);

export const stylePrivacyBox = {
  ...modalCard(520),
  bgcolor: "var(--app-paper)",
};
