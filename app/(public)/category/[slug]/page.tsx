import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/supabase/queries/taxonomy";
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
	const category = await getCategoryBySlug(slug);
	if (!category) return { title: "Category not found" };
	return { title: category.name, description: category.description ?? undefined };
}

export default async function CategoryPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const [category, language] = await Promise.all([
		getCategoryBySlug(slug),
		getLanguage(),
	]);
	if (!category) notFound();

	const articles = await listPublishedArticles({
		language,
		categorySlug: slug,
		limit: 24,
	});
	const [lead, ...rest] = articles;

	return (
		<div className="mx-auto max-w-7xl px-4 py-8 lg:py-12">
			<header className="border-b border-border pb-6">
				<p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
					Category
				</p>
				<h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
					{localizedName(category, language)}
				</h1>
				{category.description && (
					<p className="mt-2 max-w-2xl text-muted-foreground">
						{category.description}
					</p>
				)}
			</header>

			{articles.length === 0 ? (
				<EmptyState />
			) : (
				<>
					{lead && (
						<div className="mt-8">
							<ArticleCard
								article={lead}
								language={language}
								variant="hero"
							/>
						</div>
					)}
					<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{rest.map((article) => (
							<ArticleCard
								key={article.id}
								article={article}
								language={language}
							/>
						))}
					</div>
				</>
			)}
		</div>
	);
}

function EmptyState() {
	return (
		<div className="mt-12 rounded-xl border border-dashed border-border p-12 text-center">
			<p className="text-sm text-muted-foreground">
				No stories in this category yet. Check back soon.
			</p>
		</div>
	);
}
