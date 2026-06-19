import "server-only";
import { cache } from "react";
import { createSupabase } from "@/supabase/lib/server-client";
import type { Database } from "@/supabase/database.types";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export const getCurrentUser = cache(async () => {
	const supabase = await createSupabase();
	const { data } = await supabase.auth.getUser();
	return data.user;
});

export const getCurrentProfile = cache(async (): Promise<ProfileRow | null> => {
	const user = await getCurrentUser();
	if (!user) return null;
	const supabase = await createSupabase();
	const { data } = await supabase
		.from("profiles")
		.select("*")
		.eq("id", user.id)
		.maybeSingle();
	return data ?? null;
});

export async function requireStaffProfile(): Promise<ProfileRow> {
	const profile = await getCurrentProfile();
	if (!profile || (profile.role !== "admin" && profile.role !== "editor")) {
		throw new Error("Forbidden");
	}
	return profile;
}
