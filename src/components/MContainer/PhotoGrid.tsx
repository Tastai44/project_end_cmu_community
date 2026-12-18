import { Box, ButtonBase } from "@mui/material";
import { useImageUrls } from "../../hooks/useImageUrls";

interface PhotoGridProps {
	/** Stored file names (Post.photoPost). */
	photos: string[];
	/** Opens the post viewer. */
	onOpen: () => void;
}

const MAX_TILES = 4;

/**
 * Facebook-style photo layout for a post: 1 photo full width, 2 side by side, 3 as one large plus two,
 * 4+ as a 2×2 grid with a "+N" overlay on the last tile. Every tile opens the post viewer.
 */
export default function PhotoGrid({ photos, onOpen }: PhotoGridProps) {
	const { urlFor } = useImageUrls();
	if (photos.length === 0) return null;

	const tiles = photos.slice(0, MAX_TILES);
	const extra = photos.length - tiles.length;
	const count = tiles.length;

	const tileSx = (index: number) => ({
		position: "relative" as const,
		display: "block",
		overflow: "hidden",
		bgcolor: "var(--app-surface)",
		...(count === 3 && index === 0 ? { gridColumn: "1 / span 2" } : {}),
		...(count === 1 ? {} : { aspectRatio: count === 3 && index === 0 ? "2 / 1" : "1 / 1" }),
		"&:hover img": { filter: "brightness(0.95)" },
	});

	return (
		<Box
			sx={{
				display: "grid",
				gridTemplateColumns: count === 1 ? "1fr" : "1fr 1fr",
				gap: "2px",
			}}
		>
			{tiles.map((photo, index) => {
				const isLast = index === tiles.length - 1 && extra > 0;
				return (
					<ButtonBase
						key={`${photo}-${index}`}
						onClick={onOpen}
						aria-label={isLast ? `Open post, ${extra} more photo${extra > 1 ? "s" : ""}` : `Open photo ${index + 1} of ${photos.length}`}
						sx={tileSx(index)}
					>
						<img
							src={urlFor(photo)}
							alt=""
							loading="lazy"
							style={{
								display: "block",
								width: "100%",
								height: count === 1 ? "auto" : "100%",
								maxHeight: count === 1 ? 600 : undefined,
								objectFit: "cover",
							}}
						/>
						{isLast && (
							<Box
								aria-hidden
								sx={{
									position: "absolute",
									inset: 0,
									bgcolor: "rgba(0, 0, 0, 0.45)",
									color: "common.white",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									fontSize: 32,
									fontWeight: 700,
								}}
							>
								+{extra}
							</Box>
						)}
					</ButtonBase>
				);
			})}
		</Box>
	);
}
