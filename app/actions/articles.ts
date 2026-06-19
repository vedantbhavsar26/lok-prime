"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabase } from "@/supabase/lib/server-client";
import { requireStaffProfile } from "@/supabase/queries/auth";
import { err, ok, type ActionResult } from "@/lib/action-result";

const upsertSchema = z.object({
	id: z.string().uuid().optional(),
	slug: z.string().min(2).max(120),
	title: z.string().min(3).max(200),
	summary: z.string().max(500).optional().or(z.literal("")).transform((v) => v || null),
	body_markdown: z.string().default(""),
	cover_image_url: z.string().url().optional().or(z.literal("")).transform((v) => v || null),
	language: z.enum(["en", "gu", "hi"]),
	status: z.enum(["draft", "published", "archived"]),
	category_id: z.string().uuid().optional().or(z.literal("")).transform((v) => v || null),
	district_id: z.string().uuid().optional().or(z.literal("")).transform((v) => v || null),
	is_breaking: z.boolean().default(false),
	is_featured: z.boolean().default(false),
	published_at: z.string().optional().or(z.literal("")).transform((v) => v || null),
});

export type ArticleUpsertInput = z.input<typeof upsertSchema>;

export async function upsertArticle(
	input: ArticleUpsertInput,
): Promise<ActionResult<{ id: string; slug: string }>> {
	try {
		const profile = await requireStaffProfile();
		const parsed = upsertSchema.safeParse(input);
		if (!parsed.success) {
			const issue = parsed.error.issues[0];
			return err(issue ? `${issue.path.join(".")}: ${issue.message}` : "Invalid input");
		}
		const supabase = await createSupabase();
		const data = parsed.data;
		const payload = {
			...data,
			author_id: profile.id,
			published_at:
				data.status === "published" && !data.published_at
					? new Date().toISOString()
					: data.published_at,
		};
		const query = data.id
			? supabase.from("articles").update(payload).eq("id", data.id).select("id, slug").single()
			: supabase.from("articles").insert(payload).select("id, slug").single();
		const { data: result, error } = await query;
		if (error) return err(error.message);
		revalidatePath("/");
		revalidatePath(`/article/${result.slug}`);
		revalidatePath("/admin/articles");
		return ok({ id: result.id, slug: result.slug });
	} catch (e) {
		return err((e as Error).message || "Failed");
	}
}

export async function deleteArticle(id: string): Promise<ActionResult> {
	try {
		await requireStaffProfile();
		const supabase = await createSupabase();
		const { error } = await supabase.from("articles").delete().eq("id", id);
		if (error) return err(error.message);
		revalidatePath("/admin/articles");
		revalidatePath("/");
		return ok(undefined);
	} catch (e) {
		return err((e as Error).message || "Failed");
	}
}
