import Link from "next/link";
import Image from "next/image";
import { Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { timeAgo } from "@/lib/format";
import { localizedName, type Language } from "@/lib/i18n";
import type { ArticleListItem } from "@/supabase/queries/articles";

type Variant = "hero" | "feature" | "row" | "compact";

export function ArticleCard({
	article,
	language,
	variant = "feature",
}: {
	article: ArticleListItem;
	language: Language;
	variant?: Variant;
}) {
	const href = `/article/${article.slug}`;
	const categoryName = article.category
		? localizedName(article.category, language)
		: null;
	const districtName = article.district
		? localizedName(article.district, language)
		: null;

	if (variant === "hero") {
		return (
			<Link href={href} className="group relative block overflow-hidden rounded-xl">
				<div className="relative aspect-[16/10] w-full bg-muted">
					{article.cover_image_url ? (
						<Image
							src={article.cover_image_url}
							alt={article.title}
							fill
							priority
							sizes="(min-width: 1024px) 60vw, 100vw"
							className="object-cover transition-transform duration-500 group-hover:scale-105"
						/>
					) : (
						<PlaceholderImage />
					)}
					<div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
					<div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
						<div className="flex flex-wrap items-center gap-2 text-xs">
							{categoryName && (
								<Badge className="bg-destructive text-destructive-foreground">
									{categoryName}
								</Badge>
							)}
							{districtName && (
								<span className="flex items-center gap-1 text-white/80">
									<MapPin className="h-3 w-3" /> {districtName}
								</span>
							)}
						</div>
						<h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
							{article.title}
						</h2>
						{article.summary && (
							<p className="mt-2 line-clamp-2 max-w-2xl text-sm text-white/85">
								{article.summary}
							</p>
						)}
						<p className="mt-3 flex items-center gap-1 text-xs text-white/70">
							<Clock className="h-3 w-3" /> {timeAgo(article.published_at)}
						</p>
					</div>
				</div>
			</Link>
		);
	}

	if (variant === "row") {
		return (
			<Link
				href={href}
				className="group flex gap-4 rounded-lg border border-transparent p-2 transition-colors hover:border-border hover:bg-accent/40"
			>
				<div className="relative aspect-square h-24 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
					{article.cover_image_url ? (
						<Image
							src={article.cover_image_url}
							alt={article.title}
							fill
							sizes="96px"
							className="object-cover"
						/>
					) : (
						<PlaceholderImage compact />
					)}
				</div>
				<div className="flex flex-1 flex-col">
					<div className="flex items-center gap-2 text-xs text-muted-foreground">
						{categoryName && <span className="font-medium uppercase tracking-wide">{categoryName}</span>}
						{districtName && (
							<>
								<span>·</span>
								<span>{districtName}</span>
							</>
						)}
					</div>
					<h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug group-hover:underline">
						{article.title}
					</h3>
					<p className="mt-auto flex items-center gap-1 pt-1 text-xs text-muted-foreground">
						<Clock className="h-3 w-3" /> {timeAgo(article.published_at)}
					</p>
				</div>
			</Link>
		);
	}

	if (variant === "compact") {
		return (
			<Link
				href={href}
				className="group block border-b border-border py-3 last:border-0"
			>
				<h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:underline">
					{article.title}
				</h3>
				<p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
					{categoryName && <span>{categoryName}</span>}
					{categoryName && <span>·</span>}
					<Clock className="h-3 w-3" /> {timeAgo(article.published_at)}
				</p>
			</Link>
		);
	}

	return (
		<Link
			href={href}
			className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
		>
			<div className="relative aspect-[16/10] w-full bg-muted">
				{article.cover_image_url ? (
					<Image
						src={article.cover_image_url}
						alt={article.title}
						fill
						sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
						className="object-cover transition-transform duration-500 group-hover:scale-105"
					/>
				) : (
					<PlaceholderImage />
				)}
				{article.is_breaking && (
					<Badge className="absolute left-3 top-3 bg-destructive text-destructive-foreground">
						Breaking
					</Badge>
				)}
			</div>
			<div className="flex flex-1 flex-col p-4">
				<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
					{categoryName && (
						<span className="font-medium uppercase tracking-wide text-foreground/80">
							{categoryName}
						</span>
					)}
					{districtName && (
						<span className="flex items-center gap-1">
							<MapPin className="h-3 w-3" /> {districtName}
						</span>
					)}
				</div>
				<h3 className="mt-2 line-clamp-3 text-base font-semibold leading-snug group-hover:underline">
					{article.title}
				</h3>
				{article.summary && (
					<p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
						{article.summary}
					</p>
				)}
				<p className="mt-auto flex items-center gap-1 pt-3 text-xs text-muted-foreground">
					<Clock className="h-3 w-3" /> {timeAgo(article.published_at)}
				</p>
			</div>
		</Link>
	);
}

function PlaceholderImage({ compact = false }: { compact?: boolean }) {
	return (
		<div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/10">
			<span
				className={
					compact
						? "text-xs font-semibold uppercase tracking-widest text-muted-foreground"
						: "text-sm font-semibold uppercase tracking-widest text-muted-foreground"
				}
			>
				Lok Prime
			</span>
		</div>
	);
}
