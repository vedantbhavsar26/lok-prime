import Link from "next/link";
import { Radio } from "lucide-react";
import type { ArticleListItem } from "@/supabase/queries/articles";

export function BreakingTicker({ items }: { items: ArticleListItem[] }) {
	if (items.length === 0) return null;
	const loop = [...items, ...items];

	return (
		<div className="border-b border-border bg-destructive text-destructive-foreground">
			<div className="mx-auto flex h-9 max-w-7xl items-center gap-3 overflow-hidden px-4 text-sm">
				<span className="flex shrink-0 items-center gap-1.5 font-semibold uppercase tracking-wide">
					<Radio className="h-3.5 w-3.5 animate-pulse" />
					Breaking
				</span>
				<div className="relative flex-1 overflow-hidden">
					<div className="ticker-track flex gap-8 whitespace-nowrap will-change-transform">
						{loop.map((article, i) => (
							<Link
								key={`${article.id}-${i}`}
								href={`/article/${article.slug}`}
								className="font-medium hover:underline"
							>
								{article.title}
							</Link>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
