"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginUser, type LoginState } from "@/app/login/actions";

const initialState: LoginState = { status: "idle" };

const inputClass =
  "mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-[#176B45] focus:ring-1 focus:ring-[#176B45]";

export default function LoginForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(
    loginUser,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4 rounded-xl border bg-white p-6">
      {state.message && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <input type="hidden" name="next" value={next} />

      <div>
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.values?.email}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-[#176B45] px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {isPending ? "Logging in..." : "Log In"}
      </button>

      <p className="text-center text-sm text-gray-600">
        New to DesiMart?{" "}
        <Link href="/register" className="font-medium text-[#176B45] hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}