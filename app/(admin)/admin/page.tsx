import Link from "next/link";
import { ArrowUpRight, FileText, Mail, MessageSquareWarning } from "lucide-react";
import { createSupabase } from "@/supabase/lib/server-client";
import { AdminPageHeader } from "@/components/admin/page-header";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
	const supabase = await createSupabase();
	const [
		articlesPublished,
		articlesDraft,
		complaintsNew,
		subscribers,
		latest,
	] = await Promise.all([
		supabase.from("articles").select("*", { count: "exact", head: true }).eq("status", "published"),
		supabase.from("articles").select("*", { count: "exact", head: true }).eq("status", "draft"),
		supabase.from("complaints").select("*", { count: "exact", head: true }).eq("status", "new"),
		supabase.from("newsletter_subscribers").select("*", { count: "exact", head: true }).eq("is_active", true),
		supabase
			.from("articles")
			.select("id, slug, title, status, published_at, updated_at")
			.order("updated_at", { ascending: false })
			.limit(8),
	]);

	const stats = [
		{
			label: "Published",
			value: articlesPublished.count ?? 0,
			icon: FileText,
		},
		{
			label: "Drafts",
			value: articlesDraft.count ?? 0,
			icon: FileText,
		},
		{
			label: "New complaints",
			value: complaintsNew.count ?? 0,
			icon: MessageSquareWarning,
		},
		{
			label: "Active subscribers",
			value: subscribers.count ?? 0,
			icon: Mail,
		},
	];

	return (
		<div className="space-y-8">
			<AdminPageHeader
				title="Newsroom dashboard"
				description="An overview of activity across the portal."
			/>

			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{stats.map((s) => {
					const Icon = s.icon;
					return (
						<div
							key={s.label}
							className="rounded-xl border border-border bg-card p-5"
						>
							<div className="flex items-center justify-between text-muted-foreground">
								<span className="text-xs font-semibold uppercase tracking-wide">
									{s.label}
								</span>
								<Icon className="h-4 w-4" />
							</div>
							<p className="mt-3 text-3xl font-bold tracking-tight">
								{s.value}
							</p>
						</div>
					);
				})}
			</div>

			<section>
				<div className="mb-3 flex items-end justify-between">
					<h2 className="text-lg font-semibold">Recent articles</h2>
					<Link
						href="/admin/articles"
						className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
					>
						View all
						<ArrowUpRight className="h-3 w-3" />
					</Link>
				</div>
				<div className="overflow-hidden rounded-xl border border-border bg-card">
					<table className="w-full text-sm">
						<thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
							<tr>
								<th className="px-4 py-2.5 font-semibold">Title</th>
								<th className="px-4 py-2.5 font-semibold">Status</th>
								<th className="px-4 py-2.5 font-semibold">Updated</th>
							</tr>
						</thead>
						<tbody>
							{(latest.data ?? []).map((row) => (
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
									</td>
									<td className="px-4 py-2.5">
										<StatusBadge status={row.status} />
									</td>
									<td className="px-4 py-2.5 text-muted-foreground">
										{formatDate(row.updated_at)}
									</td>
								</tr>
							))}
							{(latest.data ?? []).length === 0 && (
								<tr>
									<td className="px-4 py-8 text-center text-muted-foreground" colSpan={3}>
										No articles yet.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</section>
		</div>
	);
}

function StatusBadge({ status }: { status: string }) {
	const variant: Parameters<typeof Badge>[0]["variant"] =
		status === "published"
			? "default"
			: status === "draft"
				? "secondary"
				: "outline";
	return <Badge variant={variant}>{status}</Badge>;
}
