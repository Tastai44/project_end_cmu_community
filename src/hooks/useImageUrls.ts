import { useCallback, useEffect, useState } from "react";
import { api } from "../data";

/**
 * URLs of all stored images, kept up to date after uploads, plus `urlFor(fileName)` to resolve one.
 * `urlFor` returns undefined for an empty name, so a user without a photo gets the avatar fallback
 * instead of an unrelated image (the old `urls.find(u => u.includes(""))` matched the first file).
 */
export function useImageUrls() {
	const [urls, setUrls] = useState<string[]>([]);

	useEffect(() => api.files.watchUrls(setUrls), []);

	const urlFor = useCallback(
		(fileName?: string | null) => (fileName ? urls.find((url) => url.includes(fileName)) : undefined),
		[urls]
	);

	return { urls, urlFor };
}
