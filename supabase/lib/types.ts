import type { PostgrestSingleResponse } from "@supabase/supabase-js";

export type SupabaseFNReturn<T extends (...args: any[]) => any> =
	StrictSupabaseData<Awaited<ReturnType<T>>>;

type StrictSupabaseData<T> =
	T extends PostgrestSingleResponse<infer D>
		? NonNullable<D extends Array<any> ? D[number] : D>
		: T extends Array<any>
			? NonNullable<T[number]>
			: NonNullable<T>;
