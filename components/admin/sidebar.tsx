"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
	FileText,
	Layers,
	LayoutDashboard,
	LogOut,
	Mail,
	MapPin,
	MessageSquareWarning,
	Newspaper,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/app/actions/auth";

type ProfileBrief = {
	full_name: string | null;
	email: string;
	role: "visitor" | "editor" | "admin";
};

const NAV = [
	{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
	{ href: "/admin/articles", label: "Articles", icon: FileText },
	{ href: "/admin/categories", label: "Categories", icon: Layers },
	{ href: "/admin/districts", label: "Districts", icon: MapPin },
	{ href: "/admin/complaints", label: "Complaints & tips", icon: MessageSquareWarning },
	{ href: "/admin/subscribers", label: "Subscribers", icon: Mail },
];

export function AdminSidebar({ profile }: { profile: ProfileBrief }) {
	const pathname = usePathname();
	return (
		<aside className="hidden w-60 shrink-0 border-r border-border bg-card md:flex md:flex-col">
			<div className="flex h-16 items-center gap-2 border-b border-border px-5">
				<span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
					<Newspaper className="h-5 w-5" />
				</span>
				<div className="flex flex-col leading-tight">
					<span className="text-sm font-semibold">Lok Prime</span>
					<span className="text-[10px] uppercase tracking-widest text-muted-foreground">
						Newsroom
					</span>
				</div>
			</div>
			<nav className="flex-1 space-y-1 p-3 text-sm">
				{NAV.map((item) => {
					const Icon = item.icon;
					const active = item.exact
						? pathname === item.href
						: pathname?.startsWith(item.href);
					return (
						<Link
							key={item.href}
							href={item.href}
							className={cn(
								"flex items-center gap-2.5 rounded-md px-3 py-2 transition-colors",
								active
									? "bg-foreground text-background"
									: "text-muted-foreground hover:bg-accent hover:text-foreground",
							)}
						>
							<Icon className="h-4 w-4" />
							{item.label}
						</Link>
					);
				})}
			</nav>
			<div className="border-t border-border p-3">
				<div className="rounded-md bg-muted/50 px-3 py-2.5 text-xs">
					<p className="font-semibold text-foreground">
						{profile.full_name ?? profile.email}
					</p>
					<p className="text-muted-foreground">
						{profile.role === "admin" ? "Administrator" : "Editor"}
					</p>
				</div>
				<form
					action={async () => {
						await logoutAction();
					}}
				>
					<Button
						type="submit"
						variant="ghost"
						size="sm"
						className="mt-2 w-full justify-start"
					>
						<LogOut className="h-4 w-4" />
						Sign out
					</Button>
				</form>
			</div>
		</aside>
	);
}
