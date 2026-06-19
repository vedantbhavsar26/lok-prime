import Link from "next/link";
import { Menu, Newspaper } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { LanguageSwitcher } from "./language-switcher";
import { SearchButton } from "./search-button";
import { SITE } from "@/lib/site";
import { localizedName, type Language } from "@/lib/i18n";
import type { Database } from "@/supabase/database.types";

type Category = Pick<
	Database["public"]["Tables"]["categories"]["Row"],
	"id" | "slug" | "name" | "name_gu" | "name_hi"
>;

export function SiteHeader({
	categories,
	language,
}: {
	categories: Category[];
	language: Language;
}) {
	const primary = categories.slice(0, 7);
	const overflow = categories.slice(7);

	return (
		<header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
			<div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
				<Link href="/" className="flex items-center gap-2 font-heading">
					<span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
						<Newspaper className="h-5 w-5" />
					</span>
					<span className="flex flex-col leading-tight">
						<span className="text-lg font-bold tracking-tight">
							{SITE.name}
						</span>
						<span className="hidden text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:inline">
							{SITE.tagline}
						</span>
					</span>
				</Link>

				<nav className="ml-6 hidden flex-1 items-center gap-1 text-sm lg:flex">
					{primary.map((cat) => (
						<Link
							key={cat.id}
							href={`/category/${cat.slug}`}
							className="rounded-md px-3 py-2 font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
						>
							{localizedName(cat, language)}
						</Link>
					))}
					{overflow.length > 0 && (
						<Sheet>
							<SheetTrigger className={buttonVariants({ variant: "ghost", size: "sm" })}>
								More
							</SheetTrigger>
							<SheetContent side="right">
								<SheetHeader>
									<SheetTitle>All categories</SheetTitle>
								</SheetHeader>
								<div className="mt-4 grid gap-1">
									{categories.map((cat) => (
										<Link
											key={cat.id}
											href={`/category/${cat.slug}`}
											className="rounded-md px-3 py-2 text-sm hover:bg-accent"
										>
											{localizedName(cat, language)}
										</Link>
									))}
								</div>
							</SheetContent>
						</Sheet>
					)}
				</nav>

				<div className="ml-auto flex items-center gap-1">
					<SearchButton />
					<LanguageSwitcher current={language} />
					<Link
						href="/submit"
						className={buttonVariants({
							size: "sm",
							variant: "outline",
							className: "hidden md:inline-flex",
						})}
					>
						Submit news tip
					</Link>
					<Sheet>
						<SheetTrigger
							aria-label="Open menu"
							className={buttonVariants({
								variant: "ghost",
								size: "icon",
								className: "lg:hidden",
							})}
						>
							<Menu className="h-5 w-5" />
						</SheetTrigger>
						<SheetContent side="left" className="w-72">
							<SheetHeader>
								<SheetTitle>Browse</SheetTitle>
							</SheetHeader>
							<div className="mt-4 grid gap-1">
								<Link href="/" className="rounded-md px-3 py-2 text-sm hover:bg-accent">
									Home
								</Link>
								{categories.map((cat) => (
									<Link
										key={cat.id}
										href={`/category/${cat.slug}`}
										className="rounded-md px-3 py-2 text-sm hover:bg-accent"
									>
										{localizedName(cat, language)}
									</Link>
								))}
								<Link
									href="/submit"
									className="rounded-md px-3 py-2 text-sm hover:bg-accent"
								>
									Submit news tip
								</Link>
								<Link
									href="/about"
									className="rounded-md px-3 py-2 text-sm hover:bg-accent"
								>
									About
								</Link>
								<Link
									href="/contact"
									className="rounded-md px-3 py-2 text-sm hover:bg-accent"
								>
									Contact
								</Link>
							</div>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</header>
	);
}
