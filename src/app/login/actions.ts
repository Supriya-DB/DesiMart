"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";
import { safeRedirectPath } from "@/lib/redirect";

export type LoginState = {
  status: "idle" | "error";
  message?: string;
  values?: { email: string };
};

const GENERIC_ERROR = "Invalid email or password.";

// Used so a missing account takes about as long as a wrong password
const DUMMY_HASH = bcrypt.hashSync("desimart-dummy-password", 12);

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(1).max(128),
});

export async function loginUser(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");
  const next = safeRedirectPath(String(formData.get("next") ?? ""));

  const values = { email: rawEmail };

  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    return { status: "error", message: GENERIC_ERROR, values };
  }

  const { email, password } = parsed.data;

  let user: { id: number; passwordHash: string } | null;

  try {
    user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
  } catch (error) {
    console.error("Login lookup failed:", error);
    return {
      status: "error",
      message: "Something went wrong. Please try again.",
      values,
    };
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_HASH
  );

  if (!user || !passwordMatches) {
    return { status: "error", message: GENERIC_ERROR, values };
  }

  await createSession(user.id);

  // redirect() works by throwing, so it must stay outside any try/catch
  redirect(next);
}

export async function logoutUser() {
  await deleteSession();
  redirect("/");
}