"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Minus, Plus, PenLine, Check } from "lucide-react";

type DayData = { day: string; count: number; isToday: boolean };

export function DashboardClient({
  todayCount: initialCount,
  dailyCounts: initialDailyCounts,
  insight,
  baseline,
  softCap,
  phase,
}: {
  todayCount: number;
  dailyCounts: DayData[];
  insight: string;
  baseline: number | null;
  softCap: number | null;
  phase: string;
}) {
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const dailyCounts = initialDailyCounts.map((d) =>
    d.isToday ? { ...d, count } : d
  );
  const maxCount = Math.max(...dailyCounts.map((d) => d.count), 1);

  const persist = useCallback(async (newCount: number) => {
    setSaving(true);
    setSaved(false);
    await fetch("/api/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count: newCount }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
    router.refresh();
  }, [router]);

  function increment() {
    const next = count + 1;
    setCount(next);
    persist(next);
  }

  function decrement() {
    const next = Math.max(0, count - 1);
    setCount(next);
    persist(next);
  }

  return (
    <div className="space-y-4 pt-2">
      {/* Today card */}
      <Card>
        <CardHeader><CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">Today<div className="flex items-center justify-between">
            
            <Link href="/log" className="text-muted-foreground hover:text-foreground transition-colors">
              <PenLine className="h-4 w-4" />
            </Link>
          </div></CardTitle></CardHeader>
        <CardContent>
          
          <div className="flex items-center justify-center gap-6">
            <Button
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-full text-lg"
              onClick={decrement}
              disabled={count === 0 || saving}
            >
              <Minus className="h-5 w-5" />
            </Button>
            <span className="text-5xl font-light tabular-nums w-20 text-center">{count}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-full text-lg"
              onClick={increment}
              disabled={saving}
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-3 text-xs text-muted-foreground">
            {baseline != null && baseline > 0 && <span>baseline {baseline}/day</span>}
            {softCap != null && <span>soft cap {softCap}/day</span>}
            {saved && (
              <span className="flex items-center gap-0.5">
                <Check className="h-3 w-3" /> saved
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 7-day trend */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Last 7 days</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-1 h-20">
            {dailyCounts.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-sm transition-all ${
                    d.isToday ? "bg-foreground/70" : "bg-muted-foreground/20"
                  }`}
                  style={{
                    height: `${Math.max(4, (d.count / maxCount) * 64)}px`,
                  }}
                />
                <span className={`text-[10px] ${d.isToday ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                  {d.day}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insight */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm leading-relaxed text-muted-foreground">{insight}</p>
        </CardContent>
      </Card>

      {/* Readiness indicator */}
      <Card className="border-dashed">
        <CardContent className="pt-6 text-center space-y-2">
          <p className="text-sm text-muted-foreground">You&apos;re building readiness.</p>
          {phase === "PREPARATION" && (
            <p className="text-xs text-muted-foreground/70">
              Awareness and pattern recognition matter as much as quitting itself.
            </p>
          )}
          {phase === "TRANSITION" && (
            <p className="text-xs text-muted-foreground/70">
              Gentle reduction is real progress. Every skipped cigarette counts.
            </p>
          )}
          {phase === "QUIT" && (
            <p className="text-xs text-muted-foreground/70">
              You chose to quit. That takes courage. Support is here whenever you need it.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
