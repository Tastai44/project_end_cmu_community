import { ComponentProps, lazy, Suspense } from "react";

// The share popup uses the data-grid library; loading it only when someone opens Share keeps it out of the main bundle.
const ShareCard = lazy(() => import("./ShareCard"));

/** Same props as ShareCard. Renders (and downloads) the popup only while it is open. */
export default function LazyShareCard(props: ComponentProps<typeof ShareCard>) {
	if (!props.openShare) return null;
	return (
		<Suspense fallback={null}>
			<ShareCard {...props} />
		</Suspense>
	);
}
