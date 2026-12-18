import type heic2anyLib from "heic2any";

/**
 * Converts an iPhone HEIC photo. Same call as the `heic2any` package, but the 1.3 MB library is only downloaded the
 * first time someone actually picks a HEIC file, instead of being part of every page load.
 */
export async function heic2any(options: Parameters<typeof heic2anyLib>[0]): ReturnType<typeof heic2anyLib> {
	const { default: convert } = await import("heic2any");
	return convert(options);
}
