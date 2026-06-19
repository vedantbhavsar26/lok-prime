import "server-only";
import { createSupabase } from "@/supabase/lib/server-client";
import type { Database } from "@/supabase/database.types";
import type { Language } from "@/lib/i18n";

type ArticleRow = Database["public"]["Tables"]["articles"]["Row"];

const ARTICLE_LIST_COLUMNS = `
	id,
	slug,
	title,
	summary,
	cover_image_url,
	language,
	is_breaking,
	is_featured,
	published_at,
	view_count,
	category:categories ( id, slug, name, name_gu, name_hi ),
	district:districts ( id, slug, name, name_gu, name_hi )
` as const;

export type ArticleListItem = Pick<
	ArticleRow,
	| "id"
	| "slug"
	| "title"
	| "summary"
	| "cover_image_url"
	| "language"
	| "is_breaking"
	| "is_featured"
	| "published_at"
	| "view_count"
> & {
	category: { id: string; slug: string; name: string; name_gu: string | null; name_hi: string | null } | null;
	district: { id: string; slug: string; name: string; name_gu: string | null; name_hi: string | null } | null;
};

type ListOptions = {
	language?: Language;
	categorySlug?: string;
	districtSlug?: string;
	limit?: number;
	offset?: number;
	breakingOnly?: boolean;
	featuredOnly?: boolean;
	excludeIds?: string[];
};

export async function listPublishedArticles(opts: ListOptions = {}) {
	const supabase = await createSupabase();
	let query = supabase
		.from("articles")
		.select(ARTICLE_LIST_COLUMNS)
		.eq("status", "published")
		.order("published_at", { ascending: false, nullsFirst: false });

	if (opts.language) query = query.eq("language", opts.language);
	if (opts.breakingOnly) query = query.eq("is_breaking", true);
	if (opts.featuredOnly) query = query.eq("is_featured", true);
	if (opts.categorySlug) {
		const { data: cat } = await supabase
			.from("categories")
			.select("id")
			.eq("slug", opts.categorySlug)
			.maybeSingle();
		if (!cat) return [] as ArticleListItem[];
		query = query.eq("category_id", cat.id);
	}
	if (opts.districtSlug) {
		const { data: dist } = await supabase
			.from("districts")
			.select("id")
			.eq("slug", opts.districtSlug)
			.maybeSingle();
		if (!dist) return [] as ArticleListItem[];
		query = query.eq("district_id", dist.id);
	}
	if (opts.excludeIds?.length) query = query.not("id", "in", `(${opts.excludeIds.join(",")})`);

	const limit = opts.limit ?? 12;
	const offset = opts.offset ?? 0;
	query = query.range(offset, offset + limit - 1);

	const { data, error } = await query;
	if (error) throw new Error(error.message);
	return (data ?? []) as ArticleListItem[];
}

export async function searchArticles(term: string, language?: Language) {
	const trimmed = term.trim();
	if (!trimmed) return [] as ArticleListItem[];
	const supabase = await createSupabase();
	let query = supabase
		.from("articles")
		.select(ARTICLE_LIST_COLUMNS)
		.eq("status", "published")
		.textSearch("search_vector", trimmed, { type: "websearch", config: "simple" })
		.order("published_at", { ascending: false, nullsFirst: false })
		.limit(30);
	if (language) query = query.eq("language", language);
	const { data, error } = await query;
	if (error) throw new Error(error.message);
	return (data ?? []) as ArticleListItem[];
}

export async function getArticleBySlug(slug: string) {
	const supabase = await createSupabase();
	const { data, error } = await supabase
		.from("articles")
		.select(
			`*, category:categories ( id, slug, name, name_gu, name_hi ),
			 district:districts ( id, slug, name, name_gu, name_hi ),
			 author:profiles ( id, full_name )`,
		)
		.eq("slug", slug)
		.maybeSingle();
	if (error) throw new Error(error.message);
	return data;
}

export async function incrementArticleView(slug: string) {
	const supabase = await createSupabase();
	await supabase.rpc("increment_article_views", { p_slug: slug });
}
