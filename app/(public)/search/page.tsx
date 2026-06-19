import { Search } from "lucide-react";
import { searchArticles } from "@/supabase/queries/articles";
import { getLanguage } from "@/lib/get-language";
import { ArticleCard } from "@/components/site/article-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({
	searchParams,
}: {
	searchParams: Promise<{ q?: string }>;
}) {
	const { q } = await searchParams;
	return { title: q ? `Search · ${q}` : "Search" };
}

export default async function SearchPage({
	searchParams,
}: {
	searchParams: Promise<{ q?: string }>;
}) {
	const { q } = await searchParams;
	const language = await getLanguage();
	const term = (q ?? "").trim();
	const articles = term ? await searchArticles(term, language) : [];

	return (
		<div className="mx-auto max-w-7xl px-4 py-8 lg:py-12">
			<header className="flex items-center gap-3 border-b border-border pb-5">
				<Search className="h-5 w-5 text-muted-foreground" />
				<div>
					<h1 className="text-2xl font-bold tracking-tight">
						{term ? `Results for "${term}"` : "Search news"}
					</h1>
					<p className="text-sm text-muted-foreground">
						{term
							? `${articles.length} ${articles.length === 1 ? "story" : "stories"} found.`
							: "Type a query in the search box at the top to begin."}
					</p>
				</div>
			</header>
			{term && articles.length === 0 ? (
				<div className="mt-12 rounded-xl border border-dashed border-border p-12 text-center">
					<p className="text-sm text-muted-foreground">
						We couldn't find any stories matching that search.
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
