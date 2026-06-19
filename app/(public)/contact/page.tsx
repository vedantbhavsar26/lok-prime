import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata = { title: "Contact us" };

export default function ContactPage() {
	return (
		<div className="mx-auto max-w-3xl px-4 py-10 lg:py-14">
			<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
				Contact
			</p>
			<h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
				Get in touch
			</h1>
			<p className="mt-3 text-muted-foreground">
				For story tips, complaints, advertising or press queries, reach out via
				the channels below.
			</p>

			<div className="mt-8 grid gap-4 sm:grid-cols-2">
				<Card icon={<Mail className="h-4 w-4" />} title="Newsroom">
					<a
						href={`mailto:${SITE.supportEmail}`}
						className="text-sm text-foreground hover:underline"
					>
						{SITE.supportEmail}
					</a>
				</Card>
				<Card icon={<Phone className="h-4 w-4" />} title="Helpline">
					<span className="text-sm">+91 00 0000 0000</span>
				</Card>
				<Card icon={<MapPin className="h-4 w-4" />} title="Address">
					<span className="text-sm">Ahmedabad, Gujarat</span>
				</Card>
				<Card icon={<Mail className="h-4 w-4" />} title="Send a tip">
					<Link href="/submit" className="text-sm text-foreground hover:underline">
						Open submission form
					</Link>
				</Card>
			</div>
		</div>
	);
}

function Card({
	icon,
	title,
	children,
}: {
	icon: React.ReactNode;
	title: string;
	children: React.ReactNode;
}) {
	return (
		<div className="rounded-xl border border-border bg-card p-5">
			<div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
				{icon}
				{title}
			</div>
			<div className="mt-2">{children}</div>
		</div>
	);
}
