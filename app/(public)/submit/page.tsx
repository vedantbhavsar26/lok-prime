import { MessageCircleQuestion, Newspaper, Phone } from "lucide-react";
import { listDistricts } from "@/supabase/queries/taxonomy";
import { ComplaintForm } from "@/components/site/complaint-form";

export const metadata = { title: "Submit a news tip or complaint" };

export default async function SubmitPage() {
	const districts = await listDistricts();

	return (
		<div className="mx-auto max-w-3xl px-4 py-10 lg:py-14">
			<header>
				<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
					Citizen newsroom
				</p>
				<h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
					Send us a tip or report a civic issue
				</h1>
				<p className="mt-2 text-muted-foreground">
					Your submission goes straight to our editors. We'll verify and follow
					up where needed.
				</p>
			</header>

			<div className="mt-8 grid gap-3 sm:grid-cols-3">
				<InfoCard
					icon={<Newspaper className="h-4 w-4" />}
					title="News tip"
					body="Share a story we should cover."
				/>
				<InfoCard
					icon={<MessageCircleQuestion className="h-4 w-4" />}
					title="Complaint"
					body="Report a civic issue affecting your area."
				/>
				<InfoCard
					icon={<Phone className="h-4 w-4" />}
					title="Anonymous"
					body="Email and phone are optional."
				/>
			</div>

			<div className="mt-8">
				<ComplaintForm
					districts={districts.map((d) => ({ id: d.id, name: d.name }))}
				/>
			</div>
		</div>
	);
}

function InfoCard({
	icon,
	title,
	body,
}: {
	icon: React.ReactNode;
	title: string;
	body: string;
}) {
	return (
		<div className="rounded-lg border border-border bg-muted/30 p-4">
			<div className="flex items-center gap-2 text-sm font-semibold">
				{icon}
				{title}
			</div>
			<p className="mt-1 text-xs text-muted-foreground">{body}</p>
		</div>
	);
}
