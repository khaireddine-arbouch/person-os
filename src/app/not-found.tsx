import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="text-center max-w-md">
        <p className="text-6xl font-bold text-neutral-200 mb-4">404</p>
        <h2 className="text-lg font-semibold text-neutral-900 mb-2">
          Page not found
        </h2>
        <p className="text-sm text-neutral-500 mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link href="/">
          <Button className="bg-brand-600 hover:bg-brand-500 text-white">
            <Home className="h-4 w-4 mr-1" /> Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
