import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeader({
	title,
	href,
	cta = "View all",
}: {
	title: string;
	href?: string;
	cta?: string;
}) {
	return (
		<div className="mb-4 flex items-end justify-between border-b border-border pb-2">
			<h2 className="text-lg font-bold uppercase tracking-wide">{title}</h2>
			{href && (
				<Link
					href={href}
					className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
				>
					{cta}
					<ArrowRight className="h-3 w-3" />
				</Link>
			)}
		</div>
	);
}
