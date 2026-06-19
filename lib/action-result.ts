export type ActionOk<T = void> = { ok: true; data: T };
export type ActionErr = { ok: false; error: string; fields?: Record<string, string> };
export type ActionResult<T = void> = ActionOk<T> | ActionErr;

export function ok<T>(data: T): ActionOk<T> {
	return { ok: true, data };
}

export function err(error: string, fields?: Record<string, string>): ActionErr {
	return { ok: false, error, fields };
}
