"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Wind, Timer, ArrowRight } from "lucide-react";

type UserData = {
  phase: string;
  quitDate: string | null;
};

function daysSince(date: string): number {
  const quit = new Date(date);
  const now = new Date();
  return Math.floor((now.getTime() - quit.getTime()) / (1000 * 60 * 60 * 24));
}

function BreathingExercise() {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      setSeconds((s) => {
        const next = s + 1;
        if (phase === "inhale" && next >= 4) {
          setPhase("hold");
          return 0;
        }
        if (phase === "hold" && next >= 4) {
          setPhase("exhale");
          return 0;
        }
        if (phase === "exhale" && next >= 6) {
          setPhase("inhale");
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [active, phase]);

  if (!active) {
    return (
      <Button variant="outline" className="w-full" onClick={() => setActive(true)}>
        <Wind className="h-4 w-4 mr-2" /> Start breathing exercise
      </Button>
    );
  }

  return (
    <div className="text-center space-y-4">
      <div className="relative mx-auto w-32 h-32 rounded-full border-2 border-muted flex items-center justify-center">
        <div
          className="absolute inset-2 rounded-full bg-muted/50 transition-transform duration-1000"
          style={{
            transform: `scale(${phase === "inhale" ? 0.5 + seconds * 0.12 : phase === "hold" ? 1 : 1 - seconds * 0.08})`,
          }}
        />
        <span className="relative text-lg font-light capitalize">{phase}</span>
      </div>
      <Button variant="ghost" size="sm" onClick={() => { setActive(false); setPhase("inhale"); setSeconds(0); }}>
        Stop
      </Button>
    </div>
  );
}

function CravingTimer() {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, [running]);

  const minutes = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const progress = Math.min(elapsed / (15 * 60), 1);

  if (!running) {
    return (
      <Button variant="outline" className="w-full" onClick={() => { setRunning(true); setElapsed(0); }}>
        <Timer className="h-4 w-4 mr-2" /> Start craving timer
      </Button>
    );
  }

  return (
    <div className="text-center space-y-3">
      <p className="text-3xl font-light tabular-nums">
        {minutes}:{secs.toString().padStart(2, "0")}
      </p>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-foreground/50 transition-all duration-1000"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {progress >= 1
          ? "The urge has likely passed. Well done."
          : "Most cravings pass within 15 minutes."}
      </p>
      <Button variant="ghost" size="sm" onClick={() => setRunning(false)}>
        Stop
      </Button>
    </div>
  );
}

export default function QuitPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(() => {
    fetch("/api/user")
      .then((r) => r.json())
      .then((d) => { setUser(d); setLoading(false); });
  }, []);

  useEffect(() => { fetchUser(); }, [fetchUser]);

  async function enterQuitMode() {
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phase: "QUIT", quitDate: new Date().toISOString() }),
    });
    fetchUser();
    router.refresh();
  }

  async function logRelapse() {
    await fetch("/api/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count: 1, note: "Relapse — resuming quit." }),
    });
  }

  if (loading) {
    return (
      <div className="p-4 max-w-lg mx-auto flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (user?.phase !== "QUIT") {
    return (
      <div className="p-4 max-w-lg mx-auto space-y-4">
        <div className="pt-2">
          <h1 className="text-xl font-semibold">Quit Mode</h1>
        </div>
        <Card>
          <CardContent className="pt-6 text-center space-y-4">
            <p className="text-muted-foreground leading-relaxed">
              Quit mode is available when you feel ready. There&apos;s no rush.
            </p>
            <Button onClick={enterQuitMode} className="w-full">
              I want to stop smoking <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
            <p className="text-xs text-muted-foreground">
              You can always go back to preparation or transition.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const quitDays = user.quitDate ? daysSince(user.quitDate) : 0;

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-semibold">Quit & Support</h1>
      </div>

      {/* Quit counter */}
      <Card>
        <CardContent className="pt-6 text-center">
          <p className="text-sm text-muted-foreground mb-1">Quit for</p>
          <p className="text-5xl font-light tabular-nums">{quitDays}</p>
          <p className="text-sm text-muted-foreground mt-1">day{quitDays !== 1 ? "s" : ""}</p>
        </CardContent>
      </Card>

      {/* Craving timer */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Craving support</CardTitle>
          <CardDescription>Most cravings last about 15 minutes.</CardDescription>
        </CardHeader>
        <CardContent>
          <CravingTimer />
        </CardContent>
      </Card>

      {/* Breathing */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Breathing</CardTitle>
          <CardDescription>4-4-6 pattern: Inhale, hold, exhale.</CardDescription>
        </CardHeader>
        <CardContent>
          <BreathingExercise />
        </CardContent>
      </Card>

      {/* Emergency support */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Heart className="h-4 w-4" /> Emergency support
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>Delay:</strong> Wait 10 minutes. Cravings pass.</p>
            <p><strong>Drink water:</strong> Hydration helps reduce the urge.</p>
            <p><strong>Move:</strong> A short walk changes the mental state.</p>
            <p><strong>Replace:</strong> Chew gum, snack, or hold something.</p>
          </div>
        </CardContent>
      </Card>

      {/* Relapse handling */}
      <Card className="border-dashed">
        <CardContent className="pt-6 text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            Had a cigarette? That&apos;s okay. One cigarette doesn&apos;t erase your progress.
          </p>
          <Button variant="outline" onClick={logRelapse}>
            Log and resume quitting
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
