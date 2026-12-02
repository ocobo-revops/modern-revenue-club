import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export interface CarouselPhoto {
	src: string;
	alt: string;
}

interface PhotoCarouselProps {
	photos: CarouselPhoto[];
}

const Chevron: React.FC<{ dir: "left" | "right" }> = ({ dir }) => (
	<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
		<path
			d={dir === "left" ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
			strokeWidth="3"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

// Carrousel photo : plusieurs photos visibles (1 / 2 / 3 selon l'écran),
// flèches pour passer aux suivantes, swipe natif, et clic pour agrandir.
const PhotoCarousel: React.FC<PhotoCarouselProps> = ({ photos }) => {
	const trackRef = useRef<HTMLDivElement>(null);
	const [atStart, setAtStart] = useState(true);
	const [atEnd, setAtEnd] = useState(false);
	const [open, setOpen] = useState<number | null>(null);
	const count = photos.length;

	const updateEdges = useCallback(() => {
		const track = trackRef.current;
		if (!track) return;
		setAtStart(track.scrollLeft <= 4);
		setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 4);
	}, []);

	useEffect(() => {
		const track = trackRef.current;
		if (!track) return;
		updateEdges();
		// Recalcule dès que la taille du carrousel ou des vignettes change
		// (ex. styles Tailwind CDN appliqués après le premier rendu).
		const observer = new ResizeObserver(updateEdges);
		observer.observe(track);
		for (const child of Array.from(track.children)) observer.observe(child);
		return () => observer.disconnect();
	}, [updateEdges]);

	// Fait défiler d'une "page" (le nombre de photos visibles).
	const page = (dir: 1 | -1) => {
		const track = trackRef.current;
		if (!track) return;
		track.scrollBy({ left: dir * track.clientWidth, behavior: "smooth" });
	};

	// Visionneuse plein écran : clavier + verrouillage du scroll de la page.
	useEffect(() => {
		if (open === null) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(null);
			if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % count));
			if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + count) % count));
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener("keydown", onKey);
		};
	}, [open, count]);

	const arrowClass =
		"w-12 h-12 md:w-14 md:h-14 rounded-full bg-white text-slate-900 shadow-xl border border-slate-100 flex items-center justify-center hover:bg-ocobo-primary hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none";

	return (
		<div role="region" aria-roledescription="carrousel" aria-label="Photos de l'évènement">
			<div
				ref={trackRef}
				onScroll={updateEdges}
				className="hide-scrollbar flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth"
			>
				{photos.map((photo, i) => (
					<button
						key={photo.src}
						type="button"
						onClick={() => setOpen(i)}
						aria-label={`Agrandir la photo ${i + 1} : ${photo.alt}`}
						className="group snap-start shrink-0 w-[85%] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] aspect-[4/3] rounded-[2rem] overflow-hidden shadow-lg bg-slate-100"
					>
						<img
							src={photo.src}
							alt={photo.alt}
							loading={i < 3 ? "eager" : "lazy"}
							className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
						/>
					</button>
				))}
			</div>

			<div className="mt-8 flex items-center justify-end gap-3">
				<button type="button" onClick={() => page(-1)} disabled={atStart} className={arrowClass} aria-label="Photos précédentes">
					<Chevron dir="left" />
				</button>
				<button type="button" onClick={() => page(1)} disabled={atEnd} className={arrowClass} aria-label="Photos suivantes">
					<Chevron dir="right" />
				</button>
			</div>

			{open !== null && (
				<div
					className="fixed inset-0 z-[100] bg-slate-950/95 flex items-center justify-center p-4 md:p-12"
					role="dialog"
					aria-modal="true"
					aria-label={photos[open].alt}
					onClick={() => setOpen(null)}
				>
					<img
						src={photos[open].src}
						alt={photos[open].alt}
						className="max-w-full max-h-full object-contain rounded-2xl"
						onClick={(e) => e.stopPropagation()}
					/>
					<button
						type="button"
						onClick={(e) => {
							e.stopPropagation();
							setOpen(null);
						}}
						className="absolute top-4 right-4 md:top-8 md:right-8 w-12 h-12 rounded-full bg-white/10 text-white text-2xl hover:bg-white/20 transition-all"
						aria-label="Fermer"
					>
						&times;
					</button>
					<button
						type="button"
						onClick={(e) => {
							e.stopPropagation();
							setOpen((open - 1 + count) % count);
						}}
						className={`${arrowClass} absolute left-4 md:left-8 top-1/2 -translate-y-1/2`}
						aria-label="Photo précédente"
					>
						<Chevron dir="left" />
					</button>
					<button
						type="button"
						onClick={(e) => {
							e.stopPropagation();
							setOpen((open + 1) % count);
						}}
						className={`${arrowClass} absolute right-4 md:right-8 top-1/2 -translate-y-1/2`}
						aria-label="Photo suivante"
					>
						<Chevron dir="right" />
					</button>
					<div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-[10px] font-black uppercase tracking-[0.2em]">
						{open + 1} / {count}
					</div>
				</div>
			)}
		</div>
	);
};

export default PhotoCarousel;
