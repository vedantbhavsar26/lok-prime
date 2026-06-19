import { SITE } from "@/lib/site";

export const metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
	return (
		<div className="mx-auto max-w-3xl px-4 py-10 lg:py-14 prose-article">
			<h1>Privacy policy</h1>
			<p>
				{SITE.name} respects your privacy. This page explains what information we
				collect, how we use it, and your rights as a reader.
			</p>
			<h2>Information we collect</h2>
			<p>
				We collect minimal information needed to operate the news portal: page
				view analytics, newsletter subscriber emails, and details you provide
				when submitting a news tip or complaint.
			</p>
			<h2>How we use it</h2>
			<p>
				Subscriber emails are used only to send newsletters you opt in to.
				Submission details are reviewed by our editorial team and may be used to
				follow up on the report.
			</p>
			<h2>Contact</h2>
			<p>
				For privacy queries, reach our team at {SITE.supportEmail}.
			</p>
		</div>
	);
}
