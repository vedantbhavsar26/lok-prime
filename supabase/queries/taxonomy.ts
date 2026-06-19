import "server-only";
import { cache } from "react";
import { createSupabase } from "@/supabase/lib/server-client";

export const listCategories = cache(async (options?: { activeOnly?: boolean }) => {
	const supabase = await createSupabase();
	let query = supabase
		.from("categories")
		.select("*")
		.order("sort_order", { ascending: true });
	if (options?.activeOnly !== false) query = query.eq("is_active", true);
	const { data, error } = await query;
	if (error) throw new Error(error.message);
	return data ?? [];
});

export const listDistricts = cache(async (options?: { activeOnly?: boolean }) => {
	const supabase = await createSupabase();
	let query = supabase
		.from("districts")
		.select("*")
		.order("name", { ascending: true });
	if (options?.activeOnly !== false) query = query.eq("is_active", true);
	const { data, error } = await query;
	if (error) throw new Error(error.message);
	return data ?? [];
});

export const getCategoryBySlug = cache(async (slug: string) => {
	const supabase = await createSupabase();
	const { data } = await supabase
		.from("categories")
		.select("*")
		.eq("slug", slug)
		.maybeSingle();
	return data;
});

export const getDistrictBySlug = cache(async (slug: string) => {
	const supabase = await createSupabase();
	const { data } = await supabase
		.from("districts")
		.select("*")
		.eq("slug", slug)
		.maybeSingle();
	return data;
});
