import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/supabase/database.types";

let browserClient: SupabaseClient<Database> | null = null;

export async function createSupabaseClient(): Promise<
	SupabaseClient<Database>
> {
	const isBrowser = typeof window !== "undefined";

	if (isBrowser) {
		if (browserClient) return browserClient;
		const { createSupabaseBrowserClient } = await import(
			"./lib/browser-client"
		);
		browserClient = createSupabaseBrowserClient();
		if (!browserClient) throw new Error("Failed to initialize browser client");
		return browserClient;
	}

	const { createSupabase } = await import("./lib/server-client");
	return await createSupabase();
}
