import { SITE } from "@/lib/site";

export const metadata = { title: "Terms & disclaimer" };

export default function TermsPage() {
	return (
		<div className="mx-auto max-w-3xl px-4 py-10 lg:py-14 prose-article">
			<h1>Terms & disclaimer</h1>
			<p>
				By using {SITE.name} you agree to these terms. Content published on the
				portal is for informational purposes; we make every effort to verify
				accuracy but make no warranty for absolute correctness.
			</p>
			<h2>User submissions</h2>
			<p>
				When you submit a news tip or complaint, you grant {SITE.name} the right
				to review, edit and publish the information, while protecting your
				identity where requested.
			</p>
			<h2>Intellectual property</h2>
			<p>
				All editorial content is the property of {SITE.name} unless otherwise
				attributed. Reproduction without permission is prohibited.
			</p>
		</div>
	);
}
