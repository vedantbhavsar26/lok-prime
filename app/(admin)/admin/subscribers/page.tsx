import { createSupabase } from "@/supabase/lib/server-client";
import { getCurrentProfile } from "@/supabase/queries/auth";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SubscriberRow } from "@/components/admin/subscriber-row";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
	const [supabase, profile] = await Promise.all([
		createSupabase(),
		getCurrentProfile(),
	]);
	const { data, count } = await supabase
		.from("newsletter_subscribers")
		.select("*", { count: "exact" })
		.order("created_at", { ascending: false })
		.limit(200);

	const rows = data ?? [];
	const canDelete = profile?.role === "admin";

	return (
		<div className="space-y-6">
			<AdminPageHeader
				title="Newsletter subscribers"
				description={`${count ?? 0} total subscribers.`}
			/>
			<div className="overflow-hidden rounded-xl border border-border bg-card">
				<table className="w-full text-sm">
					<thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
						<tr>
							<th className="px-4 py-2.5 font-semibold">Email</th>
							<th className="px-4 py-2.5 font-semibold">Status</th>
							<th className="px-4 py-2.5 font-semibold">Joined</th>
							<th className="px-4 py-2.5 text-right font-semibold">Actions</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => (
							<tr
								key={row.id}
								className="border-t border-border hover:bg-accent/30"
							>
								<td className="px-4 py-2.5 font-medium">{row.email}</td>
								<td className="px-4 py-2.5">
									<Badge variant={row.is_active ? "default" : "outline"}>
										{row.is_active ? "Active" : "Paused"}
									</Badge>
								</td>
								<td className="px-4 py-2.5 text-muted-foreground">
									{formatDate(row.created_at)}
								</td>
								<td className="px-4 py-2.5 text-right">
									<div className="inline-flex">
										<SubscriberRow
											id={row.id}
											is_active={row.is_active}
											canDelete={canDelete}
										/>
									</div>
								</td>
							</tr>
						))}
						{rows.length === 0 && (
							<tr>
								<td className="px-4 py-12 text-center text-muted-foreground" colSpan={4}>
									No subscribers yet.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}
