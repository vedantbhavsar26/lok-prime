import { notFound } from "next/navigation";
import { createSupabase } from "@/supabase/lib/server-client";
import { listCategories, listDistricts } from "@/supabase/queries/taxonomy";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ArticleForm } from "@/components/admin/article-form";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const supabase = await createSupabase();
	const [{ data: article }, categories, districts] = await Promise.all([
		supabase.from("articles").select("*").eq("id", id).maybeSingle(),
		listCategories({ activeOnly: false }),
		listDistricts({ activeOnly: false }),
	]);
	if (!article) notFound();

	return (
		<div className="space-y-6">
			<AdminPageHeader
				title="Edit article"
				description={article.title}
				actions={
					article.status === "published" && (
						<Link
							href={`/article/${article.slug}`}
							target="_blank"
							className={buttonVariants({ variant: "outline", size: "sm" })}
						>
							View live
							<ExternalLink className="h-3.5 w-3.5" />
						</Link>
					)
				}
			/>
			<ArticleForm
				categories={categories.map((c) => ({ id: c.id, name: c.name }))}
				districts={districts.map((d) => ({ id: d.id, name: d.name }))}
				initial={{
					id: article.id,
					slug: article.slug,
					title: article.title,
					summary: article.summary ?? "",
					body_markdown: article.body_markdown,
					cover_image_url: article.cover_image_url ?? "",
					language: article.language,
					status: article.status,
					category_id: article.category_id ?? "",
					district_id: article.district_id ?? "",
					is_breaking: article.is_breaking,
					is_featured: article.is_featured,
					published_at: article.published_at ?? "",
				}}
			/>
		</div>
	);
}
