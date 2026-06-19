"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { buttonVariants } from "@/components/ui/button";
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
import { setSubscriberActive, deleteSubscriber } from "@/app/actions/admin";

export function SubscriberRow({
	id,
	is_active,
	canDelete,
}: {
	id: string;
	is_active: boolean;
	canDelete: boolean;
}) {
	const router = useRouter();

	async function toggle(v: boolean) {
		const result = await setSubscriberActive({ id, is_active: v });
		if (!result.ok) {
			toast.error(result.error);
			return;
		}
		router.refresh();
	}

	async function handleDelete() {
		const result = await deleteSubscriber(id);
		if (!result.ok) {
			toast.error(result.error);
			return;
		}
		toast.success("Removed.");
		router.refresh();
	}

	return (
		<div className="flex items-center gap-3">
			<Switch checked={is_active} onCheckedChange={toggle} />
			{canDelete && (
				<AlertDialog>
					<AlertDialogTrigger
						className={buttonVariants({ size: "icon", variant: "ghost" })}
					>
						<Trash2 className="h-4 w-4 text-destructive" />
					</AlertDialogTrigger>
					<AlertDialogContent>
						<AlertDialogHeader>
							<AlertDialogTitle>Remove subscriber?</AlertDialogTitle>
							<AlertDialogDescription>
								They will no longer receive the newsletter.
							</AlertDialogDescription>
						</AlertDialogHeader>
						<AlertDialogFooter>
							<AlertDialogCancel>Cancel</AlertDialogCancel>
							<AlertDialogAction
								className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
								onClick={handleDelete}
							>
								Remove
							</AlertDialogAction>
						</AlertDialogFooter>
					</AlertDialogContent>
				</AlertDialog>
			)}
		</div>
	);
}
