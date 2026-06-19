"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2, MessageCircleQuestion, Newspaper } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { submitComplaint, type ComplaintInput } from "@/app/actions/complaint";
import { cn } from "@/lib/utils";

const schema = z.object({
	kind: z.enum(["complaint", "news_tip"]),
	full_name: z.string().min(2, "Name is required"),
	email: z.string().email("Enter a valid email").or(z.literal("")),
	phone: z.string().max(20).optional(),
	district_id: z.string().optional(),
	subject: z.string().min(4, "Subject is required"),
	message: z.string().min(10, "Message must be at least 10 characters"),
});

type DistrictOption = { id: string; name: string };

export function ComplaintForm({ districts }: { districts: DistrictOption[] }) {
	const [done, setDone] = useState(false);

	const form = useForm({
		defaultValues: {
			kind: "news_tip" as ComplaintInput["kind"],
			full_name: "",
			email: "",
			phone: "",
			district_id: "",
			subject: "",
			message: "",
		},
		onSubmit: async ({ value }) => {
			const parsed = schema.safeParse(value);
			if (!parsed.success) {
				toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
				return;
			}
			const result = await submitComplaint(parsed.data as ComplaintInput);
			if (!result.ok) {
				toast.error(result.error);
				return;
			}
			toast.success("Submission received. Our editors will follow up.");
			setDone(true);
		},
	});

	if (done) {
		return (
			<div className="rounded-xl border border-border bg-card p-8 text-center">
				<h2 className="text-xl font-semibold">Thanks for reaching out</h2>
				<p className="mt-2 text-sm text-muted-foreground">
					Our newsroom will review your submission. If we need more details we'll
					contact you on the email or phone you provided.
				</p>
				<Button
					className="mt-4"
					variant="outline"
					onClick={() => {
						form.reset();
						setDone(false);
					}}
				>
					Submit another
				</Button>
			</div>
		);
	}

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
			className="space-y-6 rounded-xl border border-border bg-card p-6"
		>
			<form.Field name="kind">
				{(field) => (
					<div>
						<Label className="mb-2 block">Submission type</Label>
						<div className="grid grid-cols-2 gap-2">
							<KindButton
								active={field.state.value === "news_tip"}
								onClick={() => field.handleChange("news_tip")}
								icon={<Newspaper className="h-4 w-4" />}
								label="News tip"
							/>
							<KindButton
								active={field.state.value === "complaint"}
								onClick={() => field.handleChange("complaint")}
								icon={<MessageCircleQuestion className="h-4 w-4" />}
								label="Complaint"
							/>
						</div>
					</div>
				)}
			</form.Field>

			<div className="grid gap-4 sm:grid-cols-2">
				<form.Field
					name="full_name"
					validators={{
						onChange: ({ value }) =>
							value.length >= 2 ? undefined : "Name is required",
					}}
				>
					{(field) => (
						<FieldWrapper label="Your name" error={field.state.meta.errors[0]} required>
							<Input
								required
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
						</FieldWrapper>
					)}
				</form.Field>
				<form.Field name="phone">
					{(field) => (
						<FieldWrapper label="Phone (optional)">
							<Input
								type="tel"
								value={field.state.value}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
						</FieldWrapper>
					)}
				</form.Field>
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<form.Field
					name="email"
					validators={{
						onChange: ({ value }) => {
							if (!value) return undefined;
							return z.string().email().safeParse(value).success
								? undefined
								: "Enter a valid email";
						},
					}}
				>
					{(field) => (
						<FieldWrapper label="Email (optional)" error={field.state.meta.errors[0]}>
							<Input
								type="email"
								value={field.state.value}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
						</FieldWrapper>
					)}
				</form.Field>
				<form.Field name="district_id">
					{(field) => (
						<FieldWrapper label="District (optional)">
							<Select
								value={field.state.value || undefined}
								onValueChange={(v) => field.handleChange(v ?? "")}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select district" />
								</SelectTrigger>
								<SelectContent>
									{districts.map((d) => (
										<SelectItem key={d.id} value={d.id}>
											{d.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</FieldWrapper>
					)}
				</form.Field>
			</div>

			<form.Field
				name="subject"
				validators={{
					onChange: ({ value }) =>
						value.length >= 4 ? undefined : "Subject is required",
				}}
			>
				{(field) => (
					<FieldWrapper label="Subject" error={field.state.meta.errors[0]} required>
						<Input
							required
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
						/>
					</FieldWrapper>
				)}
			</form.Field>

			<form.Field
				name="message"
				validators={{
					onChange: ({ value }) =>
						value.length >= 10 ? undefined : "Message must be at least 10 characters",
				}}
			>
				{(field) => (
					<FieldWrapper label="Message" error={field.state.meta.errors[0]} required>
						<Textarea
							required
							rows={6}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
						/>
					</FieldWrapper>
				)}
			</form.Field>

			<form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
				{([canSubmit, isSubmitting]) => (
					<Button type="submit" disabled={!canSubmit} className="w-full sm:w-auto">
						{isSubmitting ? (
							<Loader2 className="h-4 w-4 animate-spin" />
						) : (
							"Submit"
						)}
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}

function FieldWrapper({
	label,
	children,
	error,
	required,
}: {
	label: string;
	children: React.ReactNode;
	error?: unknown;
	required?: boolean;
}) {
	return (
		<div className="space-y-1.5">
			<Label className="text-sm">
				{label}
				{required && <span className="ml-0.5 text-destructive">*</span>}
			</Label>
			{children}
			{error ? (
				<p className="text-xs text-destructive">{String(error)}</p>
			) : null}
		</div>
	);
}

function KindButton({
	active,
	onClick,
	icon,
	label,
}: {
	active: boolean;
	onClick: () => void;
	icon: React.ReactNode;
	label: string;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={cn(
				"flex items-center justify-center gap-2 rounded-md border px-3 py-3 text-sm font-medium transition-colors",
				active
					? "border-foreground bg-foreground text-background"
					: "border-border bg-card text-muted-foreground hover:bg-accent",
			)}
		>
			{icon}
			{label}
		</button>
	);
}
