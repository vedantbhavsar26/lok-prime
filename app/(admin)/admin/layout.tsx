import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/sidebar";
import { getCurrentProfile } from "@/supabase/queries/auth";

export default async function AdminLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const profile = await getCurrentProfile();
	if (!profile || (profile.role !== "admin" && profile.role !== "editor")) {
		redirect("/login?error=forbidden");
	}
	return (
		<div className="flex min-h-svh flex-1">
			<AdminSidebar
				profile={{
					full_name: profile.full_name,
					email: profile.email,
					role: profile.role,
				}}
			/>
			<div className="flex flex-1 flex-col">
				<main className="flex-1 px-4 py-6 lg:px-10 lg:py-8">{children}</main>
			</div>
		</div>
	);
}
