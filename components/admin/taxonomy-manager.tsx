"use client";

import { useForm } from "@tanstack/react-form";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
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
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/format";
import type { ActionResult } from "@/lib/action-result";

type TaxonomyItem = {
	id: string;
	slug: string;
	name: string;
	name_gu: string | null;
	name_hi: string | null;
	is_active: boolean;
	sort_order?: number;
	description?: string | null;
};

type Values = {
	id?: string;
	slug: string;
	name: string;
	name_gu: string;
	name_hi: string;
	description?: string;
	sort_order?: number;
	is_active: boolean;
};

type Props = {
	kind: "category" | "district";
	items: TaxonomyItem[];
	upsertAction: (input: any) => Promise<ActionResult<{ id: string }>>;
	deleteAction: (id: string) => Promise<ActionResult>;
};

export function TaxonomyManager({ kind, items, upsertAction, deleteAction }: Props) {
	const router = useRouter();
	const [editing, setEditing] = useState<TaxonomyItem | null>(null);
	const [open, setOpen] = useState(false);
	const isCategory = kind === "category";
	const label = isCategory ? "Category" : "District";

	function startCreate() {
		setEditing(null);
		setOpen(true);
	}

	function startEdit(item: TaxonomyItem) {
		setEditing(item);
		setOpen(true);
	}

	async function handleDelete(id: string) {
		const result = await deleteAction(id);
		if (!result.ok) {
			toast.error(result.error);
			return;
		}
		toast.success(`${label} deleted.`);
		router.refresh();
	}

	return (
		<>
			<div className="flex justify-end">
				<Button onClick={startCreate}>
					<Plus className="h-4 w-4" />
					New {label.toLowerCase()}
				</Button>
			</div>

			<div className="mt-4 overflow-hidden rounded-xl border border-border bg-card">
				<table className="w-full text-sm">
					<thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
						<tr>
							<th className="px-4 py-2.5 font-semibold">Name</th>
							<th className="px-4 py-2.5 font-semibold">Slug</th>
							<th className="px-4 py-2.5 font-semibold">Translations</th>
							{isCategory && <th className="px-4 py-2.5 font-semibold">Order</th>}
							<th className="px-4 py-2.5 font-semibold">Active</th>
							<th className="px-4 py-2.5"></th>
						</tr>
					</thead>
					<tbody>
						{items.map((item) => (
							<tr
								key={item.id}
								className="border-t border-border hover:bg-accent/30"
							>
								<td className="px-4 py-2.5 font-medium">{item.name}</td>
								<td className="px-4 py-2.5 text-muted-foreground">{item.slug}</td>
								<td className="px-4 py-2.5 text-xs text-muted-foreground">
									{[item.name_gu, item.name_hi].filter(Boolean).join(" · ") || "—"}
								</td>
								{isCategory && (
									<td className="px-4 py-2.5 text-muted-foreground">{item.sort_order ?? 0}</td>
								)}
								<td className="px-4 py-2.5">
									<Badge variant={item.is_active ? "default" : "outline"}>
										{item.is_active ? "Active" : "Inactive"}
									</Badge>
								</td>
								<td className="px-4 py-2.5 text-right">
									<div className="inline-flex gap-1">
										<Button
											size="icon"
											variant="ghost"
											onClick={() => startEdit(item)}
										>
											<Pencil className="h-4 w-4" />
										</Button>
										<AlertDialog>
											<AlertDialogTrigger
												className={buttonVariants({ size: "icon", variant: "ghost" })}
											>
												<Trash2 className="h-4 w-4 text-destructive" />
											</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>
														Delete {label.toLowerCase()}?
													</AlertDialogTitle>
													<AlertDialogDescription>
														Articles linked to this {label.toLowerCase()} will
														keep their content but lose the association.
													</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AlertDialogCancel>Cancel</AlertDialogCancel>
													<AlertDialogAction
														className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
														onClick={() => handleDelete(item.id)}
													>
														Delete
													</AlertDialogAction>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
									</div>
								</td>
							</tr>
						))}
						{items.length === 0 && (
							<tr>
								<td className="px-4 py-12 text-center text-muted-foreground" colSpan={6}>
									None yet.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			<TaxonomyFormDialog
				key={editing?.id ?? "new"}
				open={open}
				onOpenChange={setOpen}
				kind={kind}
				initial={editing}
				upsertAction={upsertAction}
				onSaved={() => router.refresh()}
			/>
		</>
	);
}

function TaxonomyFormDialog({
	open,
	onOpenChange,
	kind,
	initial,
	upsertAction,
	onSaved,
}: {
	open: boolean;
	onOpenChange: (v: boolean) => void;
	kind: "category" | "district";
	initial: TaxonomyItem | null;
	upsertAction: (input: any) => Promise<ActionResult<{ id: string }>>;
	onSaved: () => void;
}) {
	const isCategory = kind === "category";
	const label = isCategory ? "Category" : "District";
	const form = useForm({
		defaultValues: {
			id: initial?.id,
			slug: initial?.slug ?? "",
			name: initial?.name ?? "",
			name_gu: initial?.name_gu ?? "",
			name_hi: initial?.name_hi ?? "",
			description: initial?.description ?? "",
			sort_order: initial?.sort_order ?? 0,
			is_active: initial?.is_active ?? true,
		} as Values,
		onSubmit: async ({ value }) => {
			const result = await upsertAction(value);
			if (!result.ok) {
				toast.error(result.error);
				return;
			}
			toast.success(`${label} saved.`);
			onOpenChange(false);
			onSaved();
		},
	});

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>
						{initial ? `Edit ${label.toLowerCase()}` : `New ${label.toLowerCase()}`}
					</DialogTitle>
				</DialogHeader>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						form.handleSubmit();
					}}
					className="grid gap-4"
				>
					<div className="grid gap-4 sm:grid-cols-2">
						<form.Field name="name">
							{(field) => (
								<div className="space-y-1.5">
									<Label>Name</Label>
									<Input
										required
										value={field.state.value}
										onChange={(e) => {
											field.handleChange(e.target.value);
											if (!form.getFieldValue("slug")) {
												form.setFieldValue("slug", slugify(e.target.value));
											}
										}}
									/>
								</div>
							)}
						</form.Field>
						<form.Field name="slug">
							{(field) => (
								<div className="space-y-1.5">
									<Label>Slug</Label>
									<Input
										required
										value={field.state.value}
										onChange={(e) => field.handleChange(slugify(e.target.value))}
									/>
								</div>
							)}
						</form.Field>
					</div>

					<div className="grid gap-4 sm:grid-cols-2">
						<form.Field name="name_gu">
							{(field) => (
								<div className="space-y-1.5">
									<Label>Name (Gujarati)</Label>
									<Input
										value={field.state.value}
										onChange={(e) => field.handleChange(e.target.value)}
									/>
								</div>
							)}
						</form.Field>
						<form.Field name="name_hi">
							{(field) => (
								<div className="space-y-1.5">
									<Label>Name (Hindi)</Label>
									<Input
										value={field.state.value}
										onChange={(e) => field.handleChange(e.target.value)}
									/>
								</div>
							)}
						</form.Field>
					</div>

					{isCategory && (
						<>
							<form.Field name="sort_order">
								{(field) => (
									<div className="space-y-1.5">
										<Label>Sort order</Label>
										<Input
											type="number"
											value={field.state.value ?? 0}
											onChange={(e) =>
												field.handleChange(Number(e.target.value))
											}
										/>
									</div>
								)}
							</form.Field>
							<form.Field name="description">
								{(field) => (
									<div className="space-y-1.5">
										<Label>Description</Label>
										<Input
											value={field.state.value ?? ""}
											onChange={(e) => field.handleChange(e.target.value)}
										/>
									</div>
								)}
							</form.Field>
						</>
					)}

					<form.Field name="is_active">
						{(field) => (
							<div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
								<Label>Show on site</Label>
								<Switch
									checked={field.state.value}
									onCheckedChange={(v) => field.handleChange(v)}
								/>
							</div>
						)}
					</form.Field>

					<DialogFooter>
						<form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
							{([canSubmit, isSubmitting]) => (
								<Button type="submit" disabled={!canSubmit}>
									{isSubmitting ? (
										<Loader2 className="h-4 w-4 animate-spin" />
									) : (
										"Save"
									)}
								</Button>
							)}
						</form.Subscribe>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
