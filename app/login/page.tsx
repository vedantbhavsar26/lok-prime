import Link from "next/link";
import { Newspaper } from "lucide-react";
import { LoginForm } from "@/components/site/login-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
	searchParams,
}: {
	searchParams: Promise<{ redirectTo?: string; error?: string }>;
}) {
	const { redirectTo, error } = await searchParams;

	return (
		<div className="flex min-h-svh flex-1 items-center justify-center bg-muted/30 px-4 py-12">
			<div className="w-full max-w-sm">
				<Link href="/" className="mb-8 flex items-center justify-center gap-2 font-semibold">
					<span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
						<Newspaper className="h-5 w-5" />
					</span>
					<span className="text-lg">Lok Prime</span>
				</Link>
				<div className="rounded-xl border border-border bg-card p-6 shadow-sm">
					<h1 className="text-xl font-semibold">Sign in to the newsroom</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						Editors and administrators only.
					</p>
					{error === "forbidden" && (
						<div className="mt-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
							This account doesn't have admin access.
						</div>
					)}
					<div className="mt-5">
						<LoginForm redirectTo={redirectTo} />
					</div>
				</div>
				<p className="mt-4 text-center text-xs text-muted-foreground">
					<Link href="/" className="hover:text-foreground">
						Back to news
					</Link>
				</p>
			</div>
		</div>
	);
}
