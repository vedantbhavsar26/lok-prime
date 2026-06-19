import type { Database } from "@/supabase/database.types";

export type Language = Database["public"]["Enums"]["article_language"];

export const LANGUAGES = [
	{ code: "en", label: "English", native: "English" },
	{ code: "gu", label: "Gujarati", native: "ગુજરાતી" },
	{ code: "hi", label: "Hindi", native: "हिन्दी" },
] as const satisfies ReadonlyArray<{
	code: Language;
	label: string;
	native: string;
}>;

export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_COOKIE = "lp-lang";

export function isLanguage(value: unknown): value is Language {
	return value === "en" || value === "gu" || value === "hi";
}

export function localizedName<
	T extends { name: string; name_gu?: string | null; name_hi?: string | null },
>(record: T, lang: Language): string {
	if (lang === "gu") return record.name_gu ?? record.name;
	if (lang === "hi") return record.name_hi ?? record.name;
	return record.name;
}
