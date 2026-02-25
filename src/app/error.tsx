"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error-50">
          <AlertTriangle className="h-6 w-6 text-error-600" />
        </div>
        <h2 className="text-lg font-semibold text-neutral-900 mb-2">
          Something went wrong
        </h2>
        <p className="text-sm text-neutral-500 mb-6">
          An unexpected error occurred. Please try again or contact support if
          the problem persists.
        </p>
        <Button
          onClick={reset}
          className="bg-brand-600 hover:bg-brand-500 text-white"
        >
          Try Again
        </Button>
      </div>
    </div>
  );
}
