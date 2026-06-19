"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabase } from "@/supabase/lib/server-client";
import { requireStaffProfile } from "@/supabase/queries/auth";
import { err, ok, type ActionResult } from "@/lib/action-result";

export async function updateComplaintStatus(
	id: string,
	status: "new" | "in_review" | "resolved" | "rejected",
	notes?: string,
): Promise<ActionResult> {
	try {
		await requireStaffProfile();
		const supabase = await createSupabase();
		const { error } = await supabase
			.from("complaints")
			.update({ status, admin_notes: notes ?? null })
			.eq("id", id);
		if (error) return err(error.message);
		revalidatePath("/admin/complaints");
		return ok(undefined);
	} catch (e) {
		return err((e as Error).message);
	}
}

export async function deleteComplaint(id: string): Promise<ActionResult> {
	try {
		const profile = await requireStaffProfile();
		if (profile.role !== "admin") return err("Only admins can delete complaints.");
		const supabase = await createSupabase();
		const { error } = await supabase.from("complaints").delete().eq("id", id);
		if (error) return err(error.message);
		revalidatePath("/admin/complaints");
		return ok(undefined);
	} catch (e) {
		return err((e as Error).message);
	}
}

const subscriberStatusSchema = z.object({
	id: z.string().uuid(),
	is_active: z.boolean(),
});

export async function setSubscriberActive(
	input: z.input<typeof subscriberStatusSchema>,
): Promise<ActionResult> {
	try {
		await requireStaffProfile();
		const parsed = subscriberStatusSchema.safeParse(input);
		if (!parsed.success) return err("Invalid input");
		const supabase = await createSupabase();
		const { error } = await supabase
			.from("newsletter_subscribers")
			.update({ is_active: parsed.data.is_active })
			.eq("id", parsed.data.id);
		if (error) return err(error.message);
		revalidatePath("/admin/subscribers");
		return ok(undefined);
	} catch (e) {
		return err((e as Error).message);
	}
}

export async function deleteSubscriber(id: string): Promise<ActionResult> {
	try {
		const profile = await requireStaffProfile();
		if (profile.role !== "admin") return err("Only admins can delete subscribers.");
		const supabase = await createSupabase();
		const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
		if (error) return err(error.message);
		revalidatePath("/admin/subscribers");
		return ok(undefined);
	} catch (e) {
		return err((e as Error).message);
	}
}
