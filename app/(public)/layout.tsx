import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { BreakingTicker } from "@/components/site/breaking-ticker";
import { listCategories, listDistricts } from "@/supabase/queries/taxonomy";
import { listPublishedArticles } from "@/supabase/queries/articles";
import { getLanguage } from "@/lib/get-language";

export default async function PublicLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const [categories, districts, breaking, language] = await Promise.all([
		listCategories(),
		listDistricts(),
		listPublishedArticles({ breakingOnly: true, limit: 8 }),
		getLanguage(),
	]);

	return (
		<>
			<SiteHeader categories={categories} language={language} />
			<BreakingTicker items={breaking} />
			<main className="flex-1">{children}</main>
			<SiteFooter
				categories={categories}
				districts={districts}
				language={language}
			/>
		</>
	);
}
