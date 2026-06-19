"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2, Lock, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction } from "@/app/actions/auth";

const schema = z.object({
	email: z.string().email("Enter a valid email"),
	password: z.string().min(6, "Password must be at least 6 characters"),
});

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
	const router = useRouter();
	const form = useForm({
		defaultValues: { email: "", password: "" },
		onSubmit: async ({ value }) => {
			const parsed = schema.safeParse(value);
			if (!parsed.success) {
				toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
				return;
			}
			const result = await loginAction({ ...parsed.data, redirectTo });
			if (!result.ok) {
				toast.error(result.error);
				return;
			}
			router.replace(result.data.redirectTo);
			router.refresh();
		},
	});

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
			className="space-y-4"
		>
			<form.Field
				name="email"
				validators={{
					onChange: ({ value }) =>
						z.string().email().safeParse(value).success
							? undefined
							: "Enter a valid email",
				}}
			>
				{(field) => (
					<div className="space-y-1.5">
						<Label htmlFor="email">Email</Label>
						<div className="relative">
							<Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								id="email"
								type="email"
								required
								className="pl-9"
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
						</div>
						{field.state.meta.isTouched && field.state.meta.errors[0] && (
							<p className="text-xs text-destructive">
								{String(field.state.meta.errors[0])}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field
				name="password"
				validators={{
					onChange: ({ value }) =>
						value.length >= 6
							? undefined
							: "Password must be at least 6 characters",
				}}
			>
				{(field) => (
					<div className="space-y-1.5">
						<Label htmlFor="password">Password</Label>
						<div className="relative">
							<Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								id="password"
								type="password"
								required
								className="pl-9"
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
						</div>
						{field.state.meta.isTouched && field.state.meta.errors[0] && (
							<p className="text-xs text-destructive">
								{String(field.state.meta.errors[0])}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
				{([canSubmit, isSubmitting]) => (
					<Button type="submit" disabled={!canSubmit} className="w-full">
						{isSubmitting ? (
							<Loader2 className="h-4 w-4 animate-spin" />
						) : (
							"Sign in"
						)}
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}
