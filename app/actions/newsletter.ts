"use server";

import { z } from "zod";
import { createSupabase } from "@/supabase/lib/server-client";
import { err, ok, type ActionResult } from "@/lib/action-result";

const schema = z.object({
	email: z.string().email(),
});

export async function subscribeNewsletter(
	input: z.input<typeof schema>,
): Promise<ActionResult<{ email: string }>> {
	const parsed = schema.safeParse(input);
	if (!parsed.success) return err("Please enter a valid email address.");
	const supabase = await createSupabase();
	const { error } = await supabase
		.from("newsletter_subscribers")
		.upsert({ email: parsed.data.email, is_active: true }, { onConflict: "email" });
	if (error) return err(error.message);
	return ok({ email: parsed.data.email });
}
