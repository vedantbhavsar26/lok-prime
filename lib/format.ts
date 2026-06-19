import { format, formatDistanceToNowStrict, parseISO } from "date-fns";

export function formatDate(input: string | Date | null | undefined) {
	if (!input) return "";
	const date = typeof input === "string" ? parseISO(input) : input;
	return format(date, "d MMM yyyy");
}

export function formatDateTime(input: string | Date | null | undefined) {
	if (!input) return "";
	const date = typeof input === "string" ? parseISO(input) : input;
	return format(date, "d MMM yyyy, h:mm a");
}

export function timeAgo(input: string | Date | null | undefined) {
	if (!input) return "";
	const date = typeof input === "string" ? parseISO(input) : input;
	return `${formatDistanceToNowStrict(date)} ago`;
}

export function slugify(input: string): string {
	return input
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[̀-ͯ]/g, "")
		.replace(/[^a-z0-9\s-]/g, "")
		.replace(/\s+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^-|-$/g, "")
		.slice(0, 96);
}
