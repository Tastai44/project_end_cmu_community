import { EMOJI_LIST } from "./emojiList";

const byCode = new Map(EMOJI_LIST.map(([code, name]) => [code, name]));

/** Official name of a stored emoji code ("1F600" → "GRINNING FACE"); undefined for codes outside the offered set. */
export function emojiName(code: string): string | undefined {
	return byCode.get(code);
}

/** The emoji the picker offers, in display order. */
export const EMOTION_EMOJIS = EMOJI_LIST.map(([unified, name, shortName]) => ({ unified, name, shortName }));
