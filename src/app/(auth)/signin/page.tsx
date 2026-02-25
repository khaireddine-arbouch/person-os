import { SignInForm } from "./signin-form";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function SignInPage() {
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
            Welcome to PersonOS
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Decision-grade professional assessment system
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
