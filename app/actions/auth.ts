"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabase } from "@/supabase/lib/server-client";
import { err, ok, type ActionResult } from "@/lib/action-result";

const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
	redirectTo: z.string().optional(),
});

export async function loginAction(
	input: z.input<typeof loginSchema>,
): Promise<ActionResult<{ redirectTo: string }>> {
	const parsed = loginSchema.safeParse(input);
	if (!parsed.success) return err("Enter a valid email and password.");

	const supabase = await createSupabase();
	const { error } = await supabase.auth.signInWithPassword({
		email: parsed.data.email,
		password: parsed.data.password,
	});
	if (error) return err(error.message);

	return ok({ redirectTo: parsed.data.redirectTo || "/admin" });
}

export async function logoutAction() {
	const supabase = await createSupabase();
	await supabase.auth.signOut();
	redirect("/login");
}
