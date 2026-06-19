"use client";

import { useRouter, usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buttonVariants } from "@/components/ui/button";
import { LANGUAGES, type Language, LANGUAGE_COOKIE } from "@/lib/i18n";

export function LanguageSwitcher({ current }: { current: Language }) {
	const router = useRouter();
	const pathname = usePathname();
	const active = LANGUAGES.find((l) => l.code === current) ?? LANGUAGES[0];

	function setLang(code: Language) {
		document.cookie = `${LANGUAGE_COOKIE}=${code}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
		router.refresh();
		if (pathname) router.replace(pathname);
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				className={buttonVariants({ variant: "ghost", size: "sm", className: "gap-2" })}
			>
				<Globe className="h-4 w-4" />
				<span className="hidden sm:inline">{active.native}</span>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				{LANGUAGES.map((lang) => (
					<DropdownMenuItem
						key={lang.code}
						onSelect={() => setLang(lang.code)}
						className={lang.code === current ? "font-semibold" : ""}
					>
						{lang.native}
						<span className="ml-auto text-xs text-muted-foreground">
							{lang.label}
						</span>
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
