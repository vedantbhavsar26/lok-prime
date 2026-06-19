import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";

marked.setOptions({ gfm: true, breaks: true });

export function renderMarkdown(markdown: string | null | undefined): string {
	if (!markdown) return "";
	const html = marked.parse(markdown, { async: false }) as string;
	return DOMPurify.sanitize(html);
}
