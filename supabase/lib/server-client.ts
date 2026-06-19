"use server";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/supabase/database.types";
import baseENV_VAR from "@/supabase/lib/env-vars";

export async function createSupabase(
	envVars: {
		NEXT_PUBLIC_SUPABASE_URL: string;
		NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
	} = {
		NEXT_PUBLIC_SUPABASE_URL: baseENV_VAR.NEXT_PUBLIC_SUPABASE_URL,
		NEXT_PUBLIC_SUPABASE_ANON_KEY: baseENV_VAR.NEXT_PUBLIC_SUPABASE_ANON_KEY,
	},
) {
	const cookieStore = await cookies();
	return createServerClient<Database>(
		envVars.NEXT_PUBLIC_SUPABASE_URL,
		envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY,
		{
			cookieOptions: {
				name: "sb-empire-session",
			},
			cookies: {
				async getAll() {
					return cookieStore.getAll();
				},
				setAll(cookiesToSet) {
					try {
						cookiesToSet.forEach(({ name, value, options }) => {
							cookieStore.set(name, value, options);
						});
					} catch {
						// The `setAll` method was called from a Server Component.
						// This can be ignored if you have middleware refreshing
						// user sessions.
					}
				},
			},
		},
	);
}

// export const createAdminSupabase = async () =>
// 	createSupabase({
// 		NEXT_PUBLIC_SUPABASE_URL: baseENV_VAR.NEXT_PUBLIC_SUPABASE_URL,
// 		NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY!,
// 	});
export const createAdminSupabase = async () => {
	const SKEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
	if (!SKEY) {
		throw new Error("SUPABASE_SERVICE_ROLE_KEY is required ");
	}
	// We use the raw createClient so it completely ignores browser cookies
	return createClient<Database>(baseENV_VAR.NEXT_PUBLIC_SUPABASE_URL, SKEY, {
		auth: {
			autoRefreshToken: false,
			persistSession: false,
			detectSessionInUrl: false,
		},
	});
};
