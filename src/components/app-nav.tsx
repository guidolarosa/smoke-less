"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PenLine, Lightbulb, Settings, ShieldOff } from "lucide-react";
import { cn } from "@/lib/utils";

const BASE_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/log", label: "Log", icon: PenLine },
  { href: "/insights", label: "Insights", icon: Lightbulb },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppNav({ phase }: { phase: string }) {
  const pathname = usePathname();

  const items =
    phase === "QUIT"
      ? [
          ...BASE_ITEMS.slice(0, 3),
          { href: "/quit", label: "Quit", icon: ShieldOff },
          BASE_ITEMS[3],
        ]
      : BASE_ITEMS;

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
      <div className="flex justify-around py-2 max-w-lg mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs transition-colors",
                active ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
