import { listCategories, listDistricts } from "@/supabase/queries/taxonomy";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ArticleForm } from "@/components/admin/article-form";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
	const [categories, districts] = await Promise.all([
		listCategories({ activeOnly: false }),
		listDistricts({ activeOnly: false }),
	]);
	return (
		<div className="space-y-6">
			<AdminPageHeader
				title="New article"
				description="Draft and publish a new story."
			/>
			<ArticleForm
				categories={categories.map((c) => ({ id: c.id, name: c.name }))}
				districts={districts.map((d) => ({ id: d.id, name: d.name }))}
			/>
		</div>
	);
}
