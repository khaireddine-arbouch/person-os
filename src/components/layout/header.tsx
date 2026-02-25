"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface HeaderProps {
  userName?: string | null;
  title?: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export function Header({ userName, title, subtitle, children }: HeaderProps) {
  const initials = userName
    ? userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-8 py-5">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">
          {title || `${greeting()}, ${userName || "there"}!`}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>
        )}
      </div>
      <div className="flex items-center gap-4">
        {children}
        <Avatar className="h-9 w-9 border border-neutral-200">
          <AvatarFallback className="bg-neutral-100 text-sm font-medium text-neutral-700">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
