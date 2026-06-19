"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SearchButton() {
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const [term, setTerm] = useState("");

	function submit(e: React.FormEvent) {
		e.preventDefault();
		const q = term.trim();
		if (!q) return;
		setOpen(false);
		router.push(`/search?q=${encodeURIComponent(q)}`);
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger
				aria-label="Search news"
				className={buttonVariants({ variant: "ghost", size: "icon" })}
			>
				<Search className="h-4 w-4" />
			</DialogTrigger>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Search news</DialogTitle>
					<DialogDescription>
						Find stories by keyword across all of Lok Prime's coverage.
					</DialogDescription>
				</DialogHeader>
				<form onSubmit={submit} className="flex gap-2">
					<Input
						autoFocus
						placeholder="What are you looking for?"
						value={term}
						onChange={(e) => setTerm(e.target.value)}
					/>
					<Button type="submit">Search</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
