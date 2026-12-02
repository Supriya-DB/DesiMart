"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerUser, type RegisterState } from "@/app/register/actions";

const initialState: RegisterState = { status: "idle" };

function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors || errors.length === 0) return null;
  return (
    <ul id={id} role="alert" className="mt-1 space-y-0.5 text-xs text-red-600">
      {errors.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </ul>
  );
}

const inputClass =
  "mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-[#176B45] focus:ring-1 focus:ring-[#176B45]";

export default function RegisterForm() {
  const [state, formAction, isPending] = useActionState(
    registerUser,
    initialState
  );

  if (state.status === "success") {
    return (
      <div className="rounded-xl border bg-white p-6 text-center">
        <p className="text-lg font-semibold text-[#176B45]">
          Account created
        </p>
        <p className="mt-2 text-sm text-gray-600">
          You can now log in with your email and password.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-lg bg-[#176B45] px-5 py-3 font-semibold text-white hover:bg-green-800"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="space-y-4 rounded-xl border bg-white p-6">
      {state.message && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          defaultValue={state.values?.name}
          aria-describedby="name-error"
          className={inputClass}
        />
        <FieldError id="name-error" errors={errors?.name} />
      </div>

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
          aria-describedby="email-error"
          className={inputClass}
        />
        <FieldError id="email-error" errors={errors?.email} />
      </div>

      <div>
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          aria-describedby="password-error"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-gray-500">
          At least 8 characters, with a letter and a number.
        </p>
        <FieldError id="password-error" errors={errors?.password} />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="text-sm font-medium">
          Confirm password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          aria-describedby="confirm-error"
          className={inputClass}
        />
        <FieldError id="confirm-error" errors={errors?.confirmPassword} />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-[#176B45] px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {isPending ? "Creating account..." : "Create Account"}
      </button>

      <p className="text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[#176B45] hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}