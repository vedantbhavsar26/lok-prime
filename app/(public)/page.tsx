import { listPublishedArticles } from "@/supabase/queries/articles";
import { listCategories, listDistricts } from "@/supabase/queries/taxonomy";
import { getLanguage } from "@/lib/get-language";
import { ArticleCard } from "@/components/site/article-card";
import { SectionHeader } from "@/components/site/section-header";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { localizedName } from "@/lib/i18n";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

export const revalidate = 30;

export default async function HomePage() {
	const language = await getLanguage();
	const [featured, latest, categories, districts] = await Promise.all([
		listPublishedArticles({ language, featuredOnly: true, limit: 6 }),
		listPublishedArticles({ language, limit: 18 }),
		listCategories(),
		listDistricts(),
	]);

	const heroPool = featured.length ? featured : latest;
	const hero = heroPool[0];
	const heroExclude = hero ? [hero.id] : [];
	const sideStories = (featured.length ? featured.slice(1, 5) : latest.slice(1, 5));
	const seenInHero = new Set([hero?.id, ...sideStories.map((a) => a.id)].filter(Boolean));
	const grid = latest.filter((a) => !seenInHero.has(a.id)).slice(0, 8);
	const trending = latest.slice(0, 6);

	const categorySections = await Promise.all(
		categories.slice(0, 4).map(async (cat) => ({
			category: cat,
			articles: await listPublishedArticles({
				language,
				categorySlug: cat.slug,
				limit: 4,
				excludeIds: [...heroExclude, ...sideStories.map((a) => a.id)],
			}),
		})),
	);

	return (
		<div className="mx-auto max-w-7xl px-4 py-6 lg:py-10">
			<section className="grid gap-4 lg:grid-cols-3">
				<div className="lg:col-span-2">
					{hero && <ArticleCard article={hero} language={language} variant="hero" />}
				</div>
				<div className="grid gap-3">
					{sideStories.map((a) => (
						<ArticleCard key={a.id} article={a} language={language} variant="row" />
					))}
				</div>
			</section>

			<section className="mt-10 grid gap-8 lg:grid-cols-3">
				<div className="lg:col-span-2">
					<SectionHeader title="Latest news" href="/category/local" />
					<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{grid.map((article) => (
							<ArticleCard
								key={article.id}
								article={article}
								language={language}
							/>
						))}
					</div>
				</div>
				<aside className="space-y-8">
					<div>
						<SectionHeader title="Trending" />
						<ol className="space-y-3">
							{trending.map((article, idx) => (
								<li key={article.id} className="flex gap-3">
									<span className="text-2xl font-bold leading-none text-muted-foreground/50">
										{String(idx + 1).padStart(2, "0")}
									</span>
									<Link
										href={`/article/${article.slug}`}
										className="line-clamp-3 text-sm font-medium hover:underline"
									>
										{article.title}
									</Link>
								</li>
							))}
						</ol>
					</div>

					<div className="rounded-xl border border-border bg-muted/40 p-5">
						<h3 className="text-sm font-bold uppercase tracking-wide">
							Daily briefing
						</h3>
						<p className="mt-1 text-xs text-muted-foreground">
							The Gujarat headlines you can't miss, every morning.
						</p>
						<div className="mt-3">
							<NewsletterForm variant="compact" />
						</div>
					</div>

					<div>
						<SectionHeader title="By district" />
						<div className="grid grid-cols-2 gap-2 text-sm">
							{districts.slice(0, 14).map((d) => (
								<Link
									key={d.id}
									href={`/district/${d.slug}`}
									className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
								>
									<MapPin className="h-3 w-3" />
									{localizedName(d, language)}
								</Link>
							))}
						</div>
					</div>
				</aside>
			</section>

			{categorySections.map(({ category, articles }) =>
				articles.length === 0 ? null : (
					<section key={category.id} className="mt-12">
						<SectionHeader
							title={localizedName(category, language)}
							href={`/category/${category.slug}`}
						/>
						<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
							{articles.map((article) => (
								<ArticleCard
									key={article.id}
									article={article}
									language={language}
								/>
							))}
						</div>
					</section>
				),
			)}

			<section className="mt-16 rounded-2xl bg-foreground p-8 text-background sm:p-12">
				<div className="grid gap-6 lg:grid-cols-2 lg:items-center">
					<div>
						<h2 className="text-2xl font-bold sm:text-3xl">
							Saw something newsworthy?
						</h2>
						<p className="mt-2 max-w-md text-sm text-background/80">
							Send us a tip or report a civic issue. Our editors review every
							submission and follow up where it matters.
						</p>
						<Link
							href="/submit"
							className="mt-5 inline-flex items-center gap-2 rounded-md bg-background px-4 py-2 text-sm font-medium text-foreground"
						>
							Submit a news tip
							<ArrowRight className="h-4 w-4" />
						</Link>
					</div>
				</div>
			</section>
		</div>
	);
}
