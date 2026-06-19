import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { getDistrictBySlug } from "@/supabase/queries/taxonomy";
import { listPublishedArticles } from "@/supabase/queries/articles";
import { getLanguage } from "@/lib/get-language";
import { ArticleCard } from "@/components/site/article-card";
import { localizedName } from "@/lib/i18n";

export const revalidate = 60;

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const district = await getDistrictBySlug(slug);
	if (!district) return { title: "District not found" };
	return { title: `${district.name} news` };
}

export default async function DistrictPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const [district, language] = await Promise.all([
		getDistrictBySlug(slug),
		getLanguage(),
	]);
	if (!district) notFound();
	const articles = await listPublishedArticles({
		language,
		districtSlug: slug,
		limit: 24,
	});

	return (
		<div className="mx-auto max-w-7xl px-4 py-8 lg:py-12">
			<header className="border-b border-border pb-6">
				<p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
					<MapPin className="h-3 w-3" /> District
				</p>
				<h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
					{localizedName(district, language)}
				</h1>
				<p className="mt-1 text-sm text-muted-foreground">
					Latest stories from {localizedName(district, language)}.
				</p>
			</header>
			{articles.length === 0 ? (
				<div className="mt-12 rounded-xl border border-dashed border-border p-12 text-center">
					<p className="text-sm text-muted-foreground">
						No stories yet from this district.
					</p>
				</div>
			) : (
				<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{articles.map((article) => (
						<ArticleCard
							key={article.id}
							article={article}
							language={language}
						/>
					))}
				</div>
			)}
		</div>
	);
}
