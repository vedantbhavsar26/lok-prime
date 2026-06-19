import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Clock, Eye, MapPin, Share2 } from "lucide-react";
import {
	getArticleBySlug,
	incrementArticleView,
	listPublishedArticles,
} from "@/supabase/queries/articles";
import { getLanguage } from "@/lib/get-language";
import { ArticleCard } from "@/components/site/article-card";
import { SectionHeader } from "@/components/site/section-header";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { localizedName } from "@/lib/i18n";

export const revalidate = 60;

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const article = await getArticleBySlug(slug);
	if (!article) return { title: "Article not found" };
	return {
		title: article.title,
		description: article.summary ?? undefined,
		openGraph: {
			title: article.title,
			description: article.summary ?? undefined,
			images: article.cover_image_url ? [article.cover_image_url] : [],
			type: "article",
		},
	};
}

export default async function ArticlePage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const [article, language] = await Promise.all([
		getArticleBySlug(slug),
		getLanguage(),
	]);
	if (!article || article.status !== "published") notFound();

	await incrementArticleView(slug);
	const related = await listPublishedArticles({
		language,
		categorySlug: article.category?.slug,
		limit: 4,
		excludeIds: [article.id],
	});
	const html = renderMarkdown(article.body_markdown);
	const categoryName = article.category
		? localizedName(article.category, language)
		: null;
	const districtName = article.district
		? localizedName(article.district, language)
		: null;

	return (
		<article className="mx-auto max-w-3xl px-4 py-8 lg:py-12">
			<div className="flex flex-wrap items-center gap-2 text-xs">
				{article.category && (
					<Link href={`/category/${article.category.slug}`}>
						<Badge variant="secondary">{categoryName}</Badge>
					</Link>
				)}
				{article.is_breaking && (
					<Badge className="bg-destructive text-destructive-foreground">
						Breaking
					</Badge>
				)}
				{districtName && (
					<Link
						href={`/district/${article.district?.slug ?? ""}`}
						className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
					>
						<MapPin className="h-3 w-3" /> {districtName}
					</Link>
				)}
			</div>

			<h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
				{article.title}
			</h1>

			{article.summary && (
				<p className="mt-4 text-lg text-muted-foreground">{article.summary}</p>
			)}

			<div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3 text-xs text-muted-foreground">
				{article.author?.full_name && (
					<span>
						By <span className="font-medium text-foreground">{article.author.full_name}</span>
					</span>
				)}
				<span className="flex items-center gap-1">
					<Clock className="h-3 w-3" />
					{formatDateTime(article.published_at ?? article.created_at)}
				</span>
				<span className="flex items-center gap-1">
					<Eye className="h-3 w-3" /> {article.view_count} views
				</span>
				<Link
					href={`#share`}
					className="ml-auto flex items-center gap-1 hover:text-foreground"
				>
					<Share2 className="h-3 w-3" /> Share
				</Link>
			</div>

			{article.cover_image_url && (
				<div className="mt-6 overflow-hidden rounded-xl">
					<Image
						src={article.cover_image_url}
						alt={article.title}
						width={1280}
						height={720}
						className="h-auto w-full object-cover"
					/>
				</div>
			)}

			{html ? (
				<div
					className="prose-article mt-8"
					dangerouslySetInnerHTML={{ __html: html }}
				/>
			) : (
				<p className="mt-8 text-muted-foreground">No article body.</p>
			)}

			{related.length > 0 && (
				<section className="mt-14">
					<SectionHeader title="More from this section" />
					<div className="grid gap-5 sm:grid-cols-2">
						{related.map((r) => (
							<ArticleCard key={r.id} article={r} language={language} />
						))}
					</div>
				</section>
			)}
		</article>
	);
}
