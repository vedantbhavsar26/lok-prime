"use server";
import { cookies } from "next/headers";

export const setCookie = async (name: string, v: string, option: any) =>
	(await cookies()).set(name, v, option);
