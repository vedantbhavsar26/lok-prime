import Link from "next/link";
import { Globe, Link2, Newspaper, Rss, Share2 } from "lucide-react";
import { SITE } from "@/lib/site";
import { localizedName, type Language } from "@/lib/i18n";
import { NewsletterForm } from "./newsletter-form";
import type { Database } from "@/supabase/database.types";

type Category = Pick<
	Database["public"]["Tables"]["categories"]["Row"],
	"id" | "slug" | "name" | "name_gu" | "name_hi"
>;
type District = Pick<
	Database["public"]["Tables"]["districts"]["Row"],
	"id" | "slug" | "name" | "name_gu" | "name_hi"
>;

export function SiteFooter({
	categories,
	districts,
	language,
}: {
	categories: Category[];
	districts: District[];
	language: Language;
}) {
	return (
		<footer className="mt-16 border-t border-border bg-muted/30">
			<div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
				<div className="md:col-span-1">
					<div className="flex items-center gap-2">
						<span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
							<Newspaper className="h-5 w-5" />
						</span>
						<span className="text-lg font-semibold">{SITE.name}</span>
					</div>
					<p className="mt-3 max-w-xs text-sm text-muted-foreground">
						Gujarat's digital newsroom — district reports, national headlines,
						and citizen voices, every day.
					</p>
					<div className="mt-4 flex items-center gap-3 text-muted-foreground">
						<a href="#" aria-label="Website" className="hover:text-foreground">
							<Globe className="h-4 w-4" />
						</a>
						<a href="#" aria-label="RSS feed" className="hover:text-foreground">
							<Rss className="h-4 w-4" />
						</a>
						<a href="#" aria-label="Share" className="hover:text-foreground">
							<Share2 className="h-4 w-4" />
						</a>
						<a href="#" aria-label="Social link" className="hover:text-foreground">
							<Link2 className="h-4 w-4" />
						</a>
					</div>
				</div>

				<div>
					<h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
						Categories
					</h4>
					<ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
						{categories.slice(0, 8).map((c) => (
							<li key={c.id}>
								<Link
									href={`/category/${c.slug}`}
									className="hover:text-foreground"
								>
									{localizedName(c, language)}
								</Link>
							</li>
						))}
					</ul>
				</div>

				<div>
					<h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
						Districts
					</h4>
					<ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-muted-foreground">
						{districts.slice(0, 12).map((d) => (
							<li key={d.id}>
								<Link
									href={`/district/${d.slug}`}
									className="hover:text-foreground"
								>
									{localizedName(d, language)}
								</Link>
							</li>
						))}
					</ul>
				</div>

				<div>
					<h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
						Daily briefing
					</h4>
					<p className="mt-3 text-sm text-muted-foreground">
						Top stories from Gujarat, in your inbox each morning.
					</p>
					<div className="mt-3">
						<NewsletterForm variant="compact" />
					</div>
				</div>
			</div>
			<div className="border-t border-border">
				<div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center">
					<p>
						© {new Date().getFullYear()} {SITE.name}. All rights reserved.
					</p>
					<nav className="flex flex-wrap gap-4">
						<Link href="/about" className="hover:text-foreground">
							About
						</Link>
						<Link href="/contact" className="hover:text-foreground">
							Contact
						</Link>
						<Link href="/privacy" className="hover:text-foreground">
							Privacy
						</Link>
						<Link href="/terms" className="hover:text-foreground">
							Terms
						</Link>
					</nav>
				</div>
			</div>
		</footer>
	);
}
