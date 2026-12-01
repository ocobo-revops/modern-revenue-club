import type React from "react";
import { useEffect, useRef, useState } from "react";

export interface CarouselPhoto {
	src: string;
	alt: string;
}

interface PhotoCarouselProps {
	photos: CarouselPhoto[];
}

// Carrousel photo : grande image + navigation (flèches, clavier, swipe) + vignettes.
// Les photos portrait et paysage sont affichées en entier sur fond sombre.
const PhotoCarousel: React.FC<PhotoCarouselProps> = ({ photos }) => {
	const [index, setIndex] = useState(0);
	const touchStartX = useRef<number | null>(null);
	const thumbsRef = useRef<HTMLDivElement>(null);
	const count = photos.length;

	const go = (next: number) => setIndex((next + count) % count);
	const step = (delta: number) => setIndex((i) => (i + delta + count) % count);

	useEffect(() => {
		// Centre la vignette active sans faire défiler la page.
		const strip = thumbsRef.current;
		const thumb = strip?.children[index] as HTMLElement | undefined;
		if (!strip || !thumb) return;
		strip.scrollTo({
			left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2,
			behavior: "smooth",
		});
	}, [index]);

	const onKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "ArrowRight") step(1);
		if (e.key === "ArrowLeft") step(-1);
	};

	const onTouchEnd = (e: React.TouchEvent) => {
		if (touchStartX.current === null) return;
		const delta = e.changedTouches[0].clientX - touchStartX.current;
		if (Math.abs(delta) > 40) step(delta < 0 ? 1 : -1);
		touchStartX.current = null;
	};

	const arrowClass =
		"absolute top-1/2 -translate-y-1/2 w-12 h-12 md:w-14 md:h-14 rounded-full bg-white/80 backdrop-blur-md text-slate-900 shadow-xl flex items-center justify-center hover:bg-ocobo-primary hover:text-white transition-all";

	return (
		<div
			className="outline-none max-w-5xl mx-auto"
			tabIndex={0}
			onKeyDown={onKeyDown}
			role="region"
			aria-roledescription="carrousel"
			aria-label="Photos de l'évènement"
		>
			<div
				className="relative rounded-[3rem] overflow-hidden shadow-xl bg-slate-900 aspect-[4/3] sm:aspect-[3/2]"
				onTouchStart={(e) => {
					touchStartX.current = e.touches[0].clientX;
				}}
				onTouchEnd={onTouchEnd}
			>
				{photos.map((photo, i) => (
					<img
						key={photo.src}
						src={photo.src}
						alt={photo.alt}
						loading={i === 0 ? "eager" : "lazy"}
						aria-hidden={i !== index}
						className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-500 ${
							i === index ? "opacity-100" : "opacity-0"
						}`}
					/>
				))}

				<button
					type="button"
					onClick={() => step(-1)}
					className={`${arrowClass} left-4 md:left-6`}
					aria-label="Photo précédente"
				>
					<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path d="M15 19l-7-7 7-7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</button>
				<button
					type="button"
					onClick={() => step(1)}
					className={`${arrowClass} right-4 md:right-6`}
					aria-label="Photo suivante"
				>
					<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path d="M9 5l7 7-7 7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</button>

				<div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-900/70 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-[0.2em]">
					{index + 1} / {count}
				</div>
			</div>

			<div
				ref={thumbsRef}
				className="hide-scrollbar relative mt-6 flex gap-3 overflow-x-auto pb-2"
			>
				{photos.map((photo, i) => (
					<button
						key={photo.src}
						type="button"
						onClick={() => go(i)}
						aria-label={`Afficher la photo ${i + 1}`}
						aria-current={i === index}
						className={`shrink-0 w-24 h-16 md:w-28 md:h-20 rounded-2xl overflow-hidden border-2 transition-all ${
							i === index
								? "border-ocobo-primary opacity-100"
								: "border-transparent opacity-50 hover:opacity-100"
						}`}
					>
						<img src={photo.src} alt="" loading="lazy" className="w-full h-full object-cover" />
					</button>
				))}
			</div>
		</div>
	);
};

export default PhotoCarousel;
