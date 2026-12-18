import { KeyboardEvent } from "react";

/**
 * Props that make a non-button element (a card, list row, image) behave like a button for keyboard and screen-reader
 * users: focusable with Tab, announced as a button, and activated with Enter or Space. Prefer a real <button>/ButtonBase
 * when the markup allows; use this when the element must stay what it is (for example a ListItem holding other blocks).
 */
export function clickableProps(onActivate: () => void, label?: string) {
	return {
		role: "button" as const,
		tabIndex: 0,
		"aria-label": label,
		onClick: onActivate,
		onKeyDown: (event: KeyboardEvent) => {
			if (event.target !== event.currentTarget) return;
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				onActivate();
			}
		},
	};
}

/** Hides content visually but keeps it for screen readers (page headings with no visible title, extra context). */
export const visuallyHidden = {
	border: 0,
	clip: "rect(0 0 0 0)",
	height: "1px",
	margin: "-1px",
	overflow: "hidden",
	padding: 0,
	position: "absolute",
	whiteSpace: "nowrap",
	width: "1px",
} as const;
