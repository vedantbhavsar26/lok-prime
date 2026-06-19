import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function proxy(request: NextRequest) {
	let response = NextResponse.next({ request });

	const supabase = createServerClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
		{
			cookieOptions: { name: "sb-empire-session" },
			cookies: {
				getAll() {
					return request.cookies.getAll();
				},
				setAll(cookiesToSet) {
					cookiesToSet.forEach(({ name, value }) =>
						request.cookies.set(name, value),
					);
					response = NextResponse.next({ request });
					cookiesToSet.forEach(({ name, value, options }) =>
						response.cookies.set(name, value, options),
					);
				},
			},
		},
	);

	const {
		data: { user },
	} = await supabase.auth.getUser();

	const { pathname } = request.nextUrl;

	if (pathname.startsWith("/admin")) {
		if (!user) {
			const url = request.nextUrl.clone();
			url.pathname = "/login";
			url.searchParams.set("redirectTo", pathname);
			return NextResponse.redirect(url);
		}
		const { data: profile } = await supabase
			.from("profiles")
			.select("role")
			.eq("id", user.id)
			.maybeSingle();
		if (!profile || (profile.role !== "admin" && profile.role !== "editor")) {
			const url = request.nextUrl.clone();
			url.pathname = "/login";
			url.searchParams.set("error", "forbidden");
			return NextResponse.redirect(url);
		}
	}

	if (pathname === "/login" && user) {
		const url = request.nextUrl.clone();
		url.pathname = "/admin";
		return NextResponse.redirect(url);
	}

	return response;
}

export const config = {
	matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp)$).*)"],
};
