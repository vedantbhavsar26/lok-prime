import { listCategories } from "@/supabase/queries/taxonomy";
import { AdminPageHeader } from "@/components/admin/page-header";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
import { upsertCategory, deleteCategory } from "@/app/actions/taxonomy";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
	const categories = await listCategories({ activeOnly: false });
	return (
		<div className="space-y-6">
			<AdminPageHeader
				title="Categories"
				description="The sections shown across the site navigation."
			/>
			<TaxonomyManager
				kind="category"
				items={categories.map((c) => ({
					id: c.id,
					slug: c.slug,
					name: c.name,
					name_gu: c.name_gu,
					name_hi: c.name_hi,
					is_active: c.is_active,
					sort_order: c.sort_order,
					description: c.description,
				}))}
				upsertAction={upsertCategory}
				deleteAction={deleteCategory}
			/>
		</div>
	);
}
