"use server";
import { cookies } from "next/headers";

export const getAllCookie = async () => (await cookies()).getAll();
