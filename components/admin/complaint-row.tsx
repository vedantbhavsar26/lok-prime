"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import {
	deleteComplaint,
	updateComplaintStatus,
} from "@/app/actions/admin";
import { formatDateTime } from "@/lib/format";

type Complaint = {
	id: string;
	kind: "complaint" | "news_tip";
	status: "new" | "in_review" | "resolved" | "rejected";
	full_name: string;
	email: string | null;
	phone: string | null;
	subject: string;
	message: string;
	admin_notes: string | null;
	created_at: string;
	district: { name: string } | null;
};

export function ComplaintRow({ complaint, canDelete }: { complaint: Complaint; canDelete: boolean }) {
	const router = useRouter();
	const [status, setStatus] = useState(complaint.status);
	const [notes, setNotes] = useState(complaint.admin_notes ?? "");
	const [saving, setSaving] = useState(false);

	async function save() {
		setSaving(true);
		const result = await updateComplaintStatus(complaint.id, status, notes);
		setSaving(false);
		if (!result.ok) {
			toast.error(result.error);
			return;
		}
		toast.success("Updated.");
		router.refresh();
	}

	async function handleDelete() {
		const result = await deleteComplaint(complaint.id);
		if (!result.ok) {
			toast.error(result.error);
			return;
		}
		toast.success("Deleted.");
		router.refresh();
	}

	return (
		<details className="group border-t border-border first:border-0">
			<summary className="flex cursor-pointer items-start gap-3 px-4 py-3 hover:bg-accent/30">
				<div className="flex-1">
					<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
						<Badge variant={complaint.kind === "complaint" ? "destructive" : "secondary"}>
							{complaint.kind === "complaint" ? "Complaint" : "News tip"}
						</Badge>
						<StatusBadge status={complaint.status} />
						{complaint.district && <span>{complaint.district.name}</span>}
						<span>·</span>
						<span>{formatDateTime(complaint.created_at)}</span>
					</div>
					<p className="mt-1 font-semibold">{complaint.subject}</p>
					<p className="text-xs text-muted-foreground">
						from {complaint.full_name}
						{complaint.email && ` · ${complaint.email}`}
						{complaint.phone && ` · ${complaint.phone}`}
					</p>
				</div>
			</summary>
			<div className="space-y-4 bg-muted/20 px-4 py-4">
				<div className="rounded-md bg-card p-3 text-sm">
					<p className="whitespace-pre-wrap">{complaint.message}</p>
				</div>
				<div className="grid gap-3 sm:grid-cols-[200px_1fr]">
					<Select value={status} onValueChange={(v) => setStatus((v ?? "new") as typeof status)}>
						<SelectTrigger>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="new">New</SelectItem>
							<SelectItem value="in_review">In review</SelectItem>
							<SelectItem value="resolved">Resolved</SelectItem>
							<SelectItem value="rejected">Rejected</SelectItem>
						</SelectContent>
					</Select>
					<Textarea
						rows={3}
						placeholder="Internal notes…"
						value={notes}
						onChange={(e) => setNotes(e.target.value)}
					/>
				</div>
				<div className="flex justify-end gap-2">
					<Button onClick={save} disabled={saving} size="sm">
						{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
					</Button>
					{canDelete && (
						<AlertDialog>
							<AlertDialogTrigger
								className={buttonVariants({ size: "sm", variant: "outline" })}
							>
								<Trash2 className="h-4 w-4 text-destructive" />
							</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle>Delete this submission?</AlertDialogTitle>
									<AlertDialogDescription>
										This cannot be undone.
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
			</div>
		</details>
	);
}

function StatusBadge({ status }: { status: Complaint["status"] }) {
	const map = {
		new: "default",
		in_review: "secondary",
		resolved: "outline",
		rejected: "destructive",
	} as const;
	const label = {
		new: "New",
		in_review: "In review",
		resolved: "Resolved",
		rejected: "Rejected",
	}[status];
	return <Badge variant={map[status]}>{label}</Badge>;
}
