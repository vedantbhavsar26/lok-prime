import { listDistricts } from "@/supabase/queries/taxonomy";
import { AdminPageHeader } from "@/components/admin/page-header";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
import { upsertDistrict, deleteDistrict } from "@/app/actions/taxonomy";

export const dynamic = "force-dynamic";

export default async function AdminDistrictsPage() {
	const districts = await listDistricts({ activeOnly: false });
	return (
		<div className="space-y-6">
			<AdminPageHeader
				title="Districts"
				description="Gujarat districts surfaced in navigation and article filters."
			/>
			<TaxonomyManager
				kind="district"
				items={districts.map((d) => ({
					id: d.id,
					slug: d.slug,
					name: d.name,
					name_gu: d.name_gu,
					name_hi: d.name_hi,
					is_active: d.is_active,
				}))}
				upsertAction={upsertDistrict}
				deleteAction={deleteDistrict}
			/>
		</div>
	);
}
