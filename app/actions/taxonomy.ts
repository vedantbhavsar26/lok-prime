"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabase } from "@/supabase/lib/server-client";
import { requireStaffProfile } from "@/supabase/queries/auth";
import { err, ok, type ActionResult } from "@/lib/action-result";

const categorySchema = z.object({
	id: z.string().uuid().optional(),
	slug: z.string().min(2).max(80),
	name: z.string().min(2).max(120),
	name_gu: z.string().optional().or(z.literal("")).transform((v) => v || null),
	name_hi: z.string().optional().or(z.literal("")).transform((v) => v || null),
	description: z.string().optional().or(z.literal("")).transform((v) => v || null),
	sort_order: z.coerce.number().int().default(0),
	is_active: z.boolean().default(true),
});

const districtSchema = z.object({
	id: z.string().uuid().optional(),
	slug: z.string().min(2).max(80),
	name: z.string().min(2).max(120),
	name_gu: z.string().optional().or(z.literal("")).transform((v) => v || null),
	name_hi: z.string().optional().or(z.literal("")).transform((v) => v || null),
	is_active: z.boolean().default(true),
});

export type CategoryInput = z.input<typeof categorySchema>;
export type DistrictInput = z.input<typeof districtSchema>;

export async function upsertCategory(input: CategoryInput): Promise<ActionResult<{ id: string }>> {
	try {
		await requireStaffProfile();
		const parsed = categorySchema.safeParse(input);
		if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid");
		const supabase = await createSupabase();
		const data = parsed.data;
		const query = data.id
			? supabase.from("categories").update(data).eq("id", data.id).select("id").single()
			: supabase.from("categories").insert(data).select("id").single();
		const { data: result, error } = await query;
		if (error) return err(error.message);
		revalidatePath("/admin/categories");
		revalidatePath("/");
		return ok({ id: result.id });
	} catch (e) {
		return err((e as Error).message);
	}
}

export async function deleteCategory(id: string): Promise<ActionResult> {
	try {
		await requireStaffProfile();
		const supabase = await createSupabase();
		const { error } = await supabase.from("categories").delete().eq("id", id);
		if (error) return err(error.message);
		revalidatePath("/admin/categories");
		return ok(undefined);
	} catch (e) {
		return err((e as Error).message);
	}
}

export async function upsertDistrict(input: DistrictInput): Promise<ActionResult<{ id: string }>> {
	try {
		await requireStaffProfile();
		const parsed = districtSchema.safeParse(input);
		if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid");
		const supabase = await createSupabase();
		const data = parsed.data;
		const query = data.id
			? supabase.from("districts").update(data).eq("id", data.id).select("id").single()
			: supabase.from("districts").insert(data).select("id").single();
		const { data: result, error } = await query;
		if (error) return err(error.message);
		revalidatePath("/admin/districts");
		revalidatePath("/");
		return ok({ id: result.id });
	} catch (e) {
		return err((e as Error).message);
	}
}

export async function deleteDistrict(id: string): Promise<ActionResult> {
	try {
		await requireStaffProfile();
		const supabase = await createSupabase();
		const { error } = await supabase.from("districts").delete().eq("id", id);
		if (error) return err(error.message);
		revalidatePath("/admin/districts");
		return ok(undefined);
	} catch (e) {
		return err((e as Error).message);
	}
}
