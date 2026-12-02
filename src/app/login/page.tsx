import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import LogoutButton from "@/components/LogoutButton";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/redirect";

type LoginPageProps = {
  searchParams: Promise<{
    next?: string | string[];
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const rawNext = Array.isArray(next) ? next[0] : next;
  const safeNext = safeRedirectPath(rawNext);

  const user = await getCurrentUser();

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Log In</h1>

      {user ? (
        <div className="rounded-xl border bg-white p-6">
          <p className="font-semibold">You&apos;re logged in as {user.name}</p>
          <p className="mt-1 text-sm text-gray-500">{user.email}</p>

          <div className="mt-5 flex items-center gap-3">
            <Link
              href={safeNext}
              className="rounded-lg bg-[#176B45] px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
            >
              Continue
            </Link>
            <LogoutButton />
          </div>
        </div>
      ) : (
        <LoginForm next={safeNext} />
      )}
    </main>
  );
}