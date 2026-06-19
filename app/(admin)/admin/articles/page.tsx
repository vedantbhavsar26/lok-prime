import Link from "next/link";
import { Plus } from "lucide-react";
import { createSupabase } from "@/supabase/lib/server-client";
import { AdminPageHeader } from "@/components/admin/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
	const supabase = await createSupabase();
	const { data } = await supabase
		.from("articles")
		.select(
			"id, title, slug, status, language, is_breaking, is_featured, published_at, updated_at, view_count, category:categories(name), district:districts(name)",
		)
		.order("updated_at", { ascending: false })
		.limit(100);

	const rows = data ?? [];

	return (
		<div className="space-y-6">
			<AdminPageHeader
				title="Articles"
				description="Create, edit and publish news stories."
				actions={
					<Link href="/admin/articles/new" className={buttonVariants()}>
						<Plus className="h-4 w-4" />
						New article
					</Link>
				}
			/>

			<div className="overflow-hidden rounded-xl border border-border bg-card">
				<table className="w-full text-sm">
					<thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
						<tr>
							<th className="px-4 py-2.5 font-semibold">Title</th>
							<th className="px-4 py-2.5 font-semibold">Category</th>
							<th className="px-4 py-2.5 font-semibold">District</th>
							<th className="px-4 py-2.5 font-semibold">Lang</th>
							<th className="px-4 py-2.5 font-semibold">Status</th>
							<th className="px-4 py-2.5 font-semibold">Views</th>
							<th className="px-4 py-2.5 font-semibold">Updated</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => (
							<tr
								key={row.id}
								className="border-t border-border hover:bg-accent/30"
							>
								<td className="px-4 py-2.5">
									<Link
										href={`/admin/articles/${row.id}`}
										className="font-medium hover:underline"
									>
										{row.title}
									</Link>
									<div className="flex items-center gap-1.5 pt-1">
										{row.is_breaking && (
											<Badge className="bg-destructive text-destructive-foreground">
												Breaking
											</Badge>
										)}
										{row.is_featured && <Badge variant="outline">Featured</Badge>}
									</div>
								</td>
								<td className="px-4 py-2.5 text-muted-foreground">
									{row.category?.name ?? "—"}
								</td>
								<td className="px-4 py-2.5 text-muted-foreground">
									{row.district?.name ?? "—"}
								</td>
								<td className="px-4 py-2.5 text-muted-foreground uppercase">
									{row.language}
								</td>
								<td className="px-4 py-2.5">
									<Badge
										variant={
											row.status === "published"
												? "default"
												: row.status === "draft"
													? "secondary"
													: "outline"
										}
									>
										{row.status}
									</Badge>
								</td>
								<td className="px-4 py-2.5 text-muted-foreground">{row.view_count}</td>
								<td className="px-4 py-2.5 text-muted-foreground">
									{formatDate(row.updated_at)}
								</td>
							</tr>
						))}
						{rows.length === 0 && (
							<tr>
								<td className="px-4 py-12 text-center text-muted-foreground" colSpan={7}>
									No articles yet. Create your first story.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}
