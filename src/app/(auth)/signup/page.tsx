import { SignUpForm } from "./signup-form";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function SignUpPage() {
  const session = await auth();
  if (session?.user) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white font-bold text-lg">
            P
          </div>
          <h1 className="text-2xl font-semibold text-neutral-900">
            Create Account
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Start your professional assessment
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
          <SignUpForm />
        </div>
      </div>
    </div>
  );
}
