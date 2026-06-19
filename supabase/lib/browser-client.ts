import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/supabase/database.types";
import envVars from "@/supabase/lib/env-vars";

let client: SupabaseClient<Database> | null = null;

export const createSupabaseBrowserClient = () => {
	if (client) return client;

	client = createBrowserClient<Database>(
		envVars.NEXT_PUBLIC_SUPABASE_URL,
		envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY,
		{
			cookieOptions: {
				name: "sb-empire-session",
				path: "/",
				sameSite: "lax",
				secure:
					typeof window !== "undefined" &&
					window.location.protocol === "https:",
			},
		},
	);
	return client;
};
