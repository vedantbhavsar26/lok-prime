"use server";

import { z } from "zod";
import { createSupabase } from "@/supabase/lib/server-client";
import { err, ok, type ActionResult } from "@/lib/action-result";

const schema = z.object({
	kind: z.enum(["complaint", "news_tip"]),
	full_name: z.string().min(2, "Name is required").max(120),
	email: z.string().email().optional().or(z.literal("")).transform((v) => v || undefined),
	phone: z.string().max(20).optional().or(z.literal("")).transform((v) => v || undefined),
	district_id: z.string().uuid().optional().or(z.literal("")).transform((v) => v || undefined),
	subject: z.string().min(4, "Subject is required").max(200),
	message: z.string().min(10, "Tell us a bit more").max(5000),
});

export type ComplaintInput = z.input<typeof schema>;

export async function submitComplaint(
	input: ComplaintInput,
): Promise<ActionResult<{ id: string }>> {
	const parsed = schema.safeParse(input);
	if (!parsed.success) {
		const first = parsed.error.issues[0];
		return err(first?.message ?? "Invalid input");
	}
	const supabase = await createSupabase();
	const { data, error } = await supabase
		.from("complaints")
		.insert(parsed.data)
		.select("id")
		.single();
	if (error) return err(error.message);
	return ok({ id: data.id });
}
