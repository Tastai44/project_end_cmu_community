import { heic2any } from "../../helper/heic";
import { validExtensions } from "../../helper/ImageLastName";

/**
 * Makes a picked file's name safe to store and to put in an image URL (the API accepts only letters, digits and
 * . _ - ( ) ~ +): whitespace is removed, any other character becomes "x" plus its code point in hex, and runs of dots
 * collapse to one. The same input always gives the same name, and a cleaned name is left as it is.
 */
export const removeSpacesBetweenWords = (inputString: string) =>
	Array.from(inputString.replace(/\s+/g, ""))
		.map((char) => (/^[A-Za-z0-9._()~+-]$/.test(char) ? char : `x${char.codePointAt(0)?.toString(16)}`))
		.join("")
		.replace(/\.{2,}/g, ".");

/**
 * Reads the image picked in a file input: converts HEIC to JPEG and rejects non-images.
 * Resolves to the file to upload plus a data-URL preview, or null when the file isn't a supported image.
 */
export async function readImageFile(input: HTMLInputElement): Promise<{ file: File; preview: string } | null> {
	const picked = input.files?.[0];
	if (!picked) return null;
	const extension = picked.name.substring(picked.name.lastIndexOf(".") + 1).toLowerCase();

	let file: File;
	if (extension === "heic") {
		const converted = (await heic2any({ blob: picked, toType: "image/jpg" })) as BlobPart;
		file = new File([converted], `${picked.name.split(".")[0]}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
	} else if (validExtensions.includes(extension)) {
		file = picked;
	} else {
		return null;
	}

	const preview = await new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => resolve(reader.result as string);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});
	return { file, preview };
}
