"use client";

import { useForm } from "@tanstack/react-form";
import { Mail, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeNewsletter } from "@/app/actions/newsletter";

const schema = z.object({
	email: z.string().email("Enter a valid email address"),
});

export function NewsletterForm({ variant = "default" }: { variant?: "default" | "compact" }) {
	const [done, setDone] = useState(false);
	const form = useForm({
		defaultValues: { email: "" },
		onSubmit: async ({ value }) => {
			const parsed = schema.safeParse(value);
			if (!parsed.success) {
				toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
				return;
			}
			const result = await subscribeNewsletter(parsed.data);
			if (!result.ok) {
				toast.error(result.error);
				return;
			}
			toast.success("You're subscribed.");
			setDone(true);
		},
	});

	if (done) {
		return (
			<p className="text-sm text-muted-foreground">
				Thank you. We've added you to the daily briefing.
			</p>
		);
	}

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className={
				variant === "compact"
					? "flex w-full max-w-sm gap-2"
					: "flex w-full max-w-md flex-col gap-2 sm:flex-row"
			}
		>
			<form.Field
				name="email"
				validators={{
					onChange: ({ value }) => {
						const r = schema.shape.email.safeParse(value);
						return r.success ? undefined : r.error.issues[0]?.message;
					},
				}}
			>
				{(field) => (
					<div className="flex flex-1 flex-col gap-1">
						<div className="relative">
							<Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								type="email"
								required
								placeholder="you@example.com"
								className="pl-9"
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
						</div>
						{field.state.meta.errors.length > 0 && field.state.meta.isTouched && (
							<p className="text-xs text-destructive">
								{String(field.state.meta.errors[0])}
							</p>
						)}
					</div>
				)}
			</form.Field>
			<form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
				{([canSubmit, isSubmitting]) => (
					<Button type="submit" disabled={!canSubmit}>
						{isSubmitting ? (
							<Loader2 className="h-4 w-4 animate-spin" />
						) : (
							"Subscribe"
						)}
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}
