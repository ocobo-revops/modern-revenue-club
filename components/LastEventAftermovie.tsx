import type React from "react";
import YouTubeAutoplay from "./YouTubeAutoplay";

interface LastEventAftermovieProps {
	onSeeEvent: () => void;
}

// Aftermovie du dernier évènement, affiché sur la page d'accueil.
const LastEventAftermovie: React.FC<LastEventAftermovieProps> = ({ onSeeEvent }) => (
	<section id="aftermovie" className="py-24">
		<div className="container mx-auto px-6">
			<div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
				<div className="max-w-2xl">
					<p className="text-[10px] font-black uppercase tracking-[0.4em] text-ocobo-primary mb-4">
						Dernier évènement · Bordeaux · 26 Novembre 2026
					</p>
					<h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tighter leading-tight">
						Comment orchestrer en 2027 les équipes qui génèrent la croissance ?
					</h2>
				</div>
				<button
					type="button"
					onClick={onSeeEvent}
					className="shrink-0 self-start md:self-auto text-ocobo-primary font-black text-xs uppercase tracking-widest hover:underline transition-all"
				>
					Revivre la soirée &rarr;
				</button>
			</div>
			<YouTubeAutoplay
				videoId="u3bsPKz40Tg"
				title="Aftermovie de la soirée Modern Revenue Club x UP' chez Locomotiv"
				posterUrl="/images/up-bordeaux-novembre-2026/aftermovie-poster.jpg"
			/>
		</div>
	</section>
);

export default LastEventAftermovie;
