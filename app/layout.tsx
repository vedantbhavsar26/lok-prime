import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
	variable: "--font-sans",
	subsets: ["latin"],
	display: "swap",
});

export const metadata: Metadata = {
	title: {
		default: "Lok Prime — Gujarat News Portal",
		template: "%s — Lok Prime",
	},
	description:
		"Lok Prime News Portal covers Gujarat, national and international news with breaking updates, district reports, and citizen voices.",
	openGraph: {
		title: "Lok Prime — Gujarat News Portal",
		description:
			"Breaking news, district reports, and citizen voices from across Gujarat.",
		type: "website",
	},
};

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" className={`${inter.variable} h-full antialiased`}>
			<body className="min-h-full flex flex-col bg-background text-foreground">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
