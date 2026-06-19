"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { renderMarkdown } from "@/lib/markdown";

export function MarkdownField({
	value,
	onChange,
}: {
	value: string;
	onChange: (v: string) => void;
}) {
	const [mode, setMode] = useState<"write" | "preview">("write");
	return (
		<div className="rounded-lg border border-border">
			<div className="flex items-center gap-2 border-b border-border bg-muted/40 px-2 py-1.5">
				<Button
					type="button"
					size="sm"
					variant={mode === "write" ? "default" : "ghost"}
					onClick={() => setMode("write")}
				>
					Write
				</Button>
				<Button
					type="button"
					size="sm"
					variant={mode === "preview" ? "default" : "ghost"}
					onClick={() => setMode("preview")}
				>
					Preview
				</Button>
				<span className="ml-auto text-xs text-muted-foreground">
					Markdown supported. Headings, links, lists, code blocks.
				</span>
			</div>
			{mode === "write" ? (
				<Textarea
					rows={18}
					value={value}
					onChange={(e) => onChange(e.target.value)}
					placeholder={"## Lede paragraph\n\nWrite the story body in Markdown..."}
					className="rounded-none border-0 focus-visible:ring-0"
				/>
			) : (
				<div
					className="prose-article min-h-[12rem] px-4 py-3"
					dangerouslySetInnerHTML={{
						__html: renderMarkdown(value) || "<p class='text-muted-foreground'>Nothing to preview yet.</p>",
					}}
				/>
			)}
		</div>
	);
}
