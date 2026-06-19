const envVars = {
	NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL!,
	NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
} satisfies Record<string, string>;

Object.entries(envVars).forEach(([key, value]) => {
	if (!value) {
		throw new Error(`Environment variable ${key} is not defined.`);
	}
});

export default envVars;
