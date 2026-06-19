"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { MarkdownField } from "./markdown-field";
import { deleteArticle, upsertArticle } from "@/app/actions/articles";
import { slugify } from "@/lib/format";

type Option = { id: string; name: string };

type FormValues = {
	id?: string;
	slug: string;
	title: string;
	summary: string;
	body_markdown: string;
	cover_image_url: string;
	language: "en" | "gu" | "hi";
	status: "draft" | "published" | "archived";
	category_id: string;
	district_id: string;
	is_breaking: boolean;
	is_featured: boolean;
	published_at: string;
};

type ArticleFormProps = {
	categories: Option[];
	districts: Option[];
	initial?: Partial<FormValues> & { id?: string };
};

const DEFAULTS: FormValues = {
	slug: "",
	title: "",
	summary: "",
	body_markdown: "",
	cover_image_url: "",
	language: "en",
	status: "draft",
	category_id: "",
	district_id: "",
	is_breaking: false,
	is_featured: false,
	published_at: "",
};

export function ArticleForm({ categories, districts, initial }: ArticleFormProps) {
	const router = useRouter();
	const isEdit = Boolean(initial?.id);
	const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));

	const form = useForm({
		defaultValues: {
			...DEFAULTS,
			...initial,
			id: initial?.id,
		} as FormValues,
		onSubmit: async ({ value }) => {
			const result = await upsertArticle(value);
			if (!result.ok) {
				toast.error(result.error);
				return;
			}
			toast.success(isEdit ? "Article updated." : "Article created.");
			if (!isEdit) router.push(`/admin/articles/${result.data.id}`);
			else router.refresh();
		},
	});

	async function handleDelete() {
		if (!initial?.id) return;
		const result = await deleteArticle(initial.id);
		if (!result.ok) {
			toast.error(result.error);
			return;
		}
		toast.success("Article deleted.");
		router.replace("/admin/articles");
	}

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
			className="grid gap-6 lg:grid-cols-3"
		>
			<div className="space-y-6 lg:col-span-2">
				<div className="rounded-xl border border-border bg-card p-5">
					<form.Field name="title">
						{(field) => (
							<div className="space-y-1.5">
								<Label htmlFor="title">Title</Label>
								<Input
									id="title"
									value={field.state.value}
									onChange={(e) => {
										field.handleChange(e.target.value);
										if (!slugTouched) {
											form.setFieldValue("slug", slugify(e.target.value));
										}
									}}
									required
								/>
							</div>
						)}
					</form.Field>

					<form.Field name="slug">
						{(field) => (
							<div className="mt-4 space-y-1.5">
								<Label htmlFor="slug">URL slug</Label>
								<Input
									id="slug"
									value={field.state.value}
									onChange={(e) => {
										setSlugTouched(true);
										field.handleChange(slugify(e.target.value));
									}}
									required
								/>
								<p className="text-xs text-muted-foreground">
									/article/{field.state.value || "your-slug"}
								</p>
							</div>
						)}
					</form.Field>

					<form.Field name="summary">
						{(field) => (
							<div className="mt-4 space-y-1.5">
								<Label htmlFor="summary">Summary</Label>
								<Textarea
									id="summary"
									rows={3}
									value={field.state.value ?? ""}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
							</div>
						)}
					</form.Field>
				</div>

				<div className="rounded-xl border border-border bg-card p-5">
					<Label className="mb-2 block text-sm font-semibold">Body</Label>
					<form.Field name="body_markdown">
						{(field) => (
							<MarkdownField
								value={field.state.value ?? ""}
								onChange={(v) => field.handleChange(v)}
							/>
						)}
					</form.Field>
				</div>
			</div>

			<aside className="space-y-6">
				<div className="rounded-xl border border-border bg-card p-5">
					<h3 className="text-sm font-semibold">Publishing</h3>
					<form.Field name="status">
						{(field) => (
							<div className="mt-3 space-y-1.5">
								<Label>Status</Label>
								<Select
									value={field.state.value}
									onValueChange={(v) =>
										field.handleChange((v ?? "draft") as FormValues["status"])
									}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="draft">Draft</SelectItem>
										<SelectItem value="published">Published</SelectItem>
										<SelectItem value="archived">Archived</SelectItem>
									</SelectContent>
								</Select>
							</div>
						)}
					</form.Field>

					<form.Field name="language">
						{(field) => (
							<div className="mt-3 space-y-1.5">
								<Label>Language</Label>
								<Select
									value={field.state.value}
									onValueChange={(v) =>
										field.handleChange((v ?? "en") as FormValues["language"])
									}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="en">English</SelectItem>
										<SelectItem value="gu">Gujarati</SelectItem>
										<SelectItem value="hi">Hindi</SelectItem>
									</SelectContent>
								</Select>
							</div>
						)}
					</form.Field>

					<div className="mt-4 space-y-3">
						<form.Field name="is_breaking">
							{(field) => (
								<div className="flex items-center justify-between">
									<Label>Breaking news</Label>
									<Switch
										checked={Boolean(field.state.value)}
										onCheckedChange={(v) => field.handleChange(v)}
									/>
								</div>
							)}
						</form.Field>
						<form.Field name="is_featured">
							{(field) => (
								<div className="flex items-center justify-between">
									<Label>Featured on homepage</Label>
									<Switch
										checked={Boolean(field.state.value)}
										onCheckedChange={(v) => field.handleChange(v)}
									/>
								</div>
							)}
						</form.Field>
					</div>
				</div>

				<div className="rounded-xl border border-border bg-card p-5">
					<h3 className="text-sm font-semibold">Taxonomy</h3>
					<form.Field name="category_id">
						{(field) => (
							<div className="mt-3 space-y-1.5">
								<Label>Category</Label>
								<Select
									value={field.state.value ?? ""}
									onValueChange={(v) => field.handleChange(v ?? "")}
								>
									<SelectTrigger>
										<SelectValue placeholder="None" />
									</SelectTrigger>
									<SelectContent>
										{categories.map((c) => (
											<SelectItem key={c.id} value={c.id}>
												{c.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}
					</form.Field>
					<form.Field name="district_id">
						{(field) => (
							<div className="mt-3 space-y-1.5">
								<Label>District</Label>
								<Select
									value={field.state.value ?? ""}
									onValueChange={(v) => field.handleChange(v ?? "")}
								>
									<SelectTrigger>
										<SelectValue placeholder="None" />
									</SelectTrigger>
									<SelectContent>
										{districts.map((d) => (
											<SelectItem key={d.id} value={d.id}>
												{d.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}
					</form.Field>
				</div>

				<div className="rounded-xl border border-border bg-card p-5">
					<h3 className="text-sm font-semibold">Cover image</h3>
					<form.Field name="cover_image_url">
						{(field) => (
							<div className="mt-3 space-y-1.5">
								<Label htmlFor="cover_image_url">Image URL</Label>
								<Input
									id="cover_image_url"
									type="url"
									placeholder="https://..."
									value={field.state.value ?? ""}
									onChange={(e) => field.handleChange(e.target.value)}
								/>
							</div>
						)}
					</form.Field>
				</div>

				<div className="flex gap-2">
					<form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
						{([canSubmit, isSubmitting]) => (
							<Button
								type="submit"
								disabled={!canSubmit}
								className="flex-1"
							>
								{isSubmitting ? (
									<Loader2 className="h-4 w-4 animate-spin" />
								) : isEdit ? (
									"Save changes"
								) : (
									"Create article"
								)}
							</Button>
						)}
					</form.Subscribe>
					{isEdit && (
						<AlertDialog>
							<AlertDialogTrigger
								className={buttonVariants({ variant: "outline", size: "icon" })}
							>
								<Trash2 className="h-4 w-4 text-destructive" />
							</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle>Delete this article?</AlertDialogTitle>
									<AlertDialogDescription>
										This will permanently remove the article and its URL.
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter>
									<AlertDialogCancel>Cancel</AlertDialogCancel>
									<AlertDialogAction
										className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
										onClick={handleDelete}
									>
										Delete
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					)}
				</div>
			</aside>
		</form>
	);
}
