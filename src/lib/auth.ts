import "server-only";

import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

// Returns the logged-in user (without the password hash) or null
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session) return null;

  return prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true },
  });
});