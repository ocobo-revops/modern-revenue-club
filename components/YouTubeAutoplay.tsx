import type React from "react";
import { useEffect, useRef, useState } from "react";

interface YouTubeAutoplayProps {
	videoId: string;
	title: string;
	posterUrl?: string;
}

// Vidéo YouTube qui se lance (sans le son, règle imposée par les navigateurs)
// quand elle arrive à l'écran, et se met en pause quand on la quitte.
// L'iframe n'est chargée qu'au premier affichage, via youtube-nocookie.com.
const YouTubeAutoplay: React.FC<YouTubeAutoplayProps> = ({ videoId, title, posterUrl }) => {
	const wrapperRef = useRef<HTMLDivElement>(null);
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const [mounted, setMounted] = useState(false);
	const visibleRef = useRef(false);

	const command = (func: "playVideo" | "pauseVideo") => {
		iframeRef.current?.contentWindow?.postMessage(
			JSON.stringify({ event: "command", func, args: [] }),
			"*",
		);
	};

	useEffect(() => {
		const el = wrapperRef.current;
		if (!el) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				visibleRef.current = entry.isIntersecting;
				if (entry.isIntersecting) {
					setMounted(true);
					command("playVideo");
				} else {
					command("pauseVideo");
				}
			},
			{ threshold: 0.5 },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const params = new URLSearchParams({
		autoplay: "1",
		mute: "1",
		playsinline: "1",
		rel: "0",
		modestbranding: "1",
		enablejsapi: "1",
		loop: "1",
		playlist: videoId,
		origin: typeof window !== "undefined" ? window.location.origin : "",
	});

	return (
		<div
			ref={wrapperRef}
			className="relative rounded-[3rem] overflow-hidden shadow-xl bg-slate-900 aspect-video"
		>
			{posterUrl && !mounted && (
				<img src={posterUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
			)}
			{mounted && (
				<iframe
					ref={iframeRef}
					className="absolute inset-0 w-full h-full"
					src={`https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`}
					title={title}
					allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
					allowFullScreen
					onLoad={() => {
						// Si on a déjà quitté la vidéo pendant le chargement, on la met en pause.
						if (!visibleRef.current) setTimeout(() => command("pauseVideo"), 500);
					}}
				/>
			)}
		</div>
	);
};

export default YouTubeAutoplay;
