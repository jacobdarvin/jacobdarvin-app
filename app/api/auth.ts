"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  AUTH_COOKIE,
  SESSION_LENGTH,
  checkCredentials,
  createSession,
} from "@/lib/auth";
import type { FormState } from "./posts";

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!(await checkCredentials(email, password))) {
    return { error: "Invalid email or password." };
  }

  (await cookies()).set(AUTH_COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: SESSION_LENGTH,
    path: "/",
  });

  redirect("/post");
}

export async function logout() {
  (await cookies()).delete(AUTH_COOKIE);
  redirect("/");
}
