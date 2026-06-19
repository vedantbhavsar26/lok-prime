export const SITE = {
	name: "Lok Prime",
	tagline: "Gujarat's voice, every minute",
	url: "https://lokprime.example",
	supportEmail: "newsroom@lokprime.example",
} as const;

export type CategoryLinkRecord = {
	slug: string;
	name: string;
	name_gu: string | null;
	name_hi: string | null;
};
