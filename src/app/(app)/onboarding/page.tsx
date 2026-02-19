"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const REASONS = [
  { value: "health", label: "Health" },
  { value: "money", label: "Money" },
  { value: "freedom", label: "Freedom" },
  { value: "family", label: "Family" },
  { value: "other", label: "Other" },
];

const READINESS = [
  { value: "not_ready", label: "Not ready yet" },
  { value: "thinking", label: "Thinking about it" },
  { value: "ready_soon", label: "Ready soon" },
  { value: "ready", label: "Ready to quit" },
];

type OnboardingData = {
  cigsPerDay: number;
  rolledOrFactory: string;
  yearsSmoking: number;
  quitReason: string;
  readinessLevel: string;
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    cigsPerDay: 10,
    rolledOrFactory: "factory",
    yearsSmoking: 5,
    quitReason: "",
    readinessLevel: "thinking",
  });

  const totalSteps = 5;
  const isLast = step === totalSteps - 1;

  function update<K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  async function finish() {
    setLoading(true);
    await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setLoading(false);
    router.push("/dashboard");
  }

  async function skipAll() {
    setLoading(true);
    await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setLoading(false);
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Progress bar */}
        <div className="mb-6 flex gap-1.5">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                i <= step ? "bg-foreground/40" : "bg-muted"
              }`}
            />
          ))}
        </div>

        <Card>
          {step === 0 && (
            <>
              <CardHeader>
                <CardTitle className="text-xl">Cigarettes per day</CardTitle>
                <CardDescription>Approximately how many do you smoke?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-center gap-6">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 rounded-full text-lg"
                    onClick={() => update("cigsPerDay", Math.max(0, data.cigsPerDay - 1))}
                  >
                    −
                  </Button>
                  <span className="text-4xl font-light tabular-nums w-16 text-center">
                    {data.cigsPerDay}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 rounded-full text-lg"
                    onClick={() => update("cigsPerDay", data.cigsPerDay + 1)}
                  >
                    +
                  </Button>
                </div>
              </CardContent>
            </>
          )}

          {step === 1 && (
            <>
              <CardHeader>
                <CardTitle className="text-xl">Rolled or factory-made?</CardTitle>
                <CardDescription>This helps understand your habit.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  {[
                    { value: "factory", label: "Factory-made" },
                    { value: "rolled", label: "Rolled" },
                    { value: "both", label: "Both" },
                  ].map((opt) => (
                    <Button
                      key={opt.value}
                      variant={data.rolledOrFactory === opt.value ? "default" : "outline"}
                      className="flex-1"
                      onClick={() => update("rolledOrFactory", opt.value)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </>
          )}

          {step === 2 && (
            <>
              <CardHeader>
                <CardTitle className="text-xl">How long have you smoked?</CardTitle>
                <CardDescription>Years, roughly.</CardDescription>
              </CardHeader>
              <CardContent>
                <Input
                  type="number"
                  min={1}
                  max={80}
                  value={data.yearsSmoking}
                  onChange={(e) => update("yearsSmoking", parseInt(e.target.value) || 1)}
                  className="text-center text-xl h-12"
                />
                <p className="text-sm text-muted-foreground text-center mt-2">years</p>
              </CardContent>
            </>
          )}

          {step === 3 && (
            <>
              <CardHeader>
                <CardTitle className="text-xl">Main reason for quitting</CardTitle>
                <CardDescription>What matters most to you?</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2">
                  {REASONS.map((r) => (
                    <Button
                      key={r.value}
                      variant={data.quitReason === r.value ? "default" : "outline"}
                      className="justify-start"
                      onClick={() => update("quitReason", r.value)}
                    >
                      {r.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </>
          )}

          {step === 4 && (
            <>
              <CardHeader>
                <CardTitle className="text-xl">Where are you right now?</CardTitle>
                <CardDescription>There is no wrong answer.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2">
                  {READINESS.map((r) => (
                    <Button
                      key={r.value}
                      variant={data.readinessLevel === r.value ? "default" : "outline"}
                      className="justify-start"
                      onClick={() => update("readinessLevel", r.value)}
                    >
                      {r.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </>
          )}

          <CardContent className="pt-0">
            <div className="flex gap-2 pt-2">
              <Button variant="ghost" className="text-muted-foreground" onClick={skipAll} disabled={loading}>
                Skip all
              </Button>
              <div className="flex-1" />
              {step > 0 && (
                <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={loading}>
                  Back
                </Button>
              )}
              <Button
                onClick={() => (isLast ? finish() : setStep((s) => s + 1))}
                disabled={loading}
              >
                {loading ? "…" : isLast ? "Get started" : "Next"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
