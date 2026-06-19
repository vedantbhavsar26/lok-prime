import { createSupabase } from "@/supabase/lib/server-client";
import { getCurrentProfile } from "@/supabase/queries/auth";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ComplaintRow } from "@/components/admin/complaint-row";

export const dynamic = "force-dynamic";

export default async function AdminComplaintsPage() {
	const [supabase, profile] = await Promise.all([
		createSupabase(),
		getCurrentProfile(),
	]);
	const { data } = await supabase
		.from("complaints")
		.select(
			"id, kind, status, full_name, email, phone, subject, message, admin_notes, created_at, district:districts(name)",
		)
		.order("created_at", { ascending: false })
		.limit(100);
	const rows = data ?? [];
	const canDelete = profile?.role === "admin";

	return (
		<div className="space-y-6">
			<AdminPageHeader
				title="Complaints & news tips"
				description="Citizen submissions awaiting editorial review."
			/>
			<div className="overflow-hidden rounded-xl border border-border bg-card">
				{rows.length === 0 ? (
					<p className="px-4 py-12 text-center text-sm text-muted-foreground">
						Nothing here yet.
					</p>
				) : (
					rows.map((c) => (
						<ComplaintRow
							key={c.id}
							complaint={{
								id: c.id,
								kind: c.kind,
								status: c.status,
								full_name: c.full_name,
								email: c.email,
								phone: c.phone,
								subject: c.subject,
								message: c.message,
								admin_notes: c.admin_notes,
								created_at: c.created_at,
								district: c.district as { name: string } | null,
							}}
							canDelete={canDelete}
						/>
					))
				)}
			</div>
		</div>
	);
}
