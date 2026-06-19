import { Newspaper, Users, MapPin } from "lucide-react";
import { SITE } from "@/lib/site";

export const metadata = { title: "About us" };

export default function AboutPage() {
	return (
		<div className="mx-auto max-w-3xl px-4 py-10 lg:py-14">
			<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
				About
			</p>
			<h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
				{SITE.name}
			</h1>
			<p className="mt-4 text-lg text-muted-foreground">
				{SITE.name} is a Gujarat-focused digital newsroom covering local,
				district, state, national and international news in Gujarati, Hindi and
				English. Our editors publish breaking updates, ground reports, and
				citizen submissions to keep readers informed.
			</p>

			<div className="mt-10 grid gap-4 sm:grid-cols-3">
				<Pillar
					icon={<Newspaper className="h-5 w-5" />}
					title="Independent reporting"
					body="Verified stories from across Gujarat and beyond."
				/>
				<Pillar
					icon={<MapPin className="h-5 w-5" />}
					title="District-first"
					body="Coverage from every district and taluka."
				/>
				<Pillar
					icon={<Users className="h-5 w-5" />}
					title="Citizen voices"
					body="Tips and complaints reviewed by our newsroom."
				/>
			</div>
		</div>
	);
}

function Pillar({
	icon,
	title,
	body,
}: {
	icon: React.ReactNode;
	title: string;
	body: string;
}) {
	return (
		<div className="rounded-xl border border-border bg-card p-5">
			<div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted text-foreground">
				{icon}
			</div>
			<h3 className="mt-4 text-sm font-semibold">{title}</h3>
			<p className="mt-1 text-sm text-muted-foreground">{body}</p>
		</div>
	);
}
