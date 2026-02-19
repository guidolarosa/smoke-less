"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Minus, Plus, Check } from "lucide-react";

export default function LogPage() {
  const [count, setCount] = useState(0);
  const [note, setNote] = useState("");
  const [enjoyedCount, setEnjoyedCount] = useState<number | null>(null);
  const [automaticCount, setAutomaticCount] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/log")
      .then((r) => r.json())
      .then((logs) => {
        if (!Array.isArray(logs)) return;
        const today = new Date().toDateString();
        const todayLog = logs.find(
          (l: { date: string }) => new Date(l.date).toDateString() === today
        );
        if (todayLog) {
          setCount(todayLog.count);
          setNote(todayLog.note || "");
          setEnjoyedCount(todayLog.enjoyedCount);
          setAutomaticCount(todayLog.automaticCount);
        }
        setLoaded(true);
      });
  }, []);

  const save = useCallback(async (c: number, n: string, ec: number | null, ac: number | null) => {
    setSaved(false);
    await fetch("/api/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count: c, note: n || null, enjoyedCount: ec, automaticCount: ac }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, []);

  function increment() {
    const next = count + 1;
    setCount(next);
    save(next, note, enjoyedCount, automaticCount);
  }

  function decrement() {
    const next = Math.max(0, count - 1);
    setCount(next);
    save(next, note, enjoyedCount, automaticCount);
  }

  function saveNote() {
    save(count, note, enjoyedCount, automaticCount);
  }

  if (!loaded) {
    return (
      <div className="p-4 max-w-lg mx-auto flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-semibold">Log</h1>
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Count */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Cigarettes today
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center gap-8">
            <Button
              variant="outline"
              size="icon"
              className="h-14 w-14 rounded-full text-xl"
              onClick={decrement}
            >
              <Minus className="h-5 w-5" />
            </Button>
            <span className="text-6xl font-light tabular-nums w-24 text-center">{count}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-14 w-14 rounded-full text-xl"
              onClick={increment}
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
          {saved && (
            <p className="text-xs text-muted-foreground text-center mt-3 flex items-center justify-center gap-1">
              <Check className="h-3 w-3" /> Saved
            </p>
          )}
        </CardContent>
      </Card>

      {/* Enjoyed vs Automatic (Reduction tool) */}
      {count > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              How did they feel?
            </CardTitle>
            <CardDescription>Distinguishing enjoyed vs. automatic cigarettes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm">Enjoyed</span>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => {
                    const v = Math.max(0, (enjoyedCount ?? 0) - 1);
                    setEnjoyedCount(v);
                    save(count, note, v, automaticCount);
                  }}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="text-lg tabular-nums w-8 text-center">{enjoyedCount ?? 0}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => {
                    const v = Math.min(count, (enjoyedCount ?? 0) + 1);
                    setEnjoyedCount(v);
                    save(count, note, v, automaticCount);
                  }}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Automatic</span>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => {
                    const v = Math.max(0, (automaticCount ?? 0) - 1);
                    setAutomaticCount(v);
                    save(count, note, enjoyedCount, v);
                  }}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="text-lg tabular-nums w-8 text-center">{automaticCount ?? 0}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => {
                    const v = Math.min(count, (automaticCount ?? 0) + 1);
                    setAutomaticCount(v);
                    save(count, note, enjoyedCount, v);
                  }}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Note */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Note</CardTitle>
          <CardDescription>Mood, context, anything you noticed.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="Optional — how was today?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
          <Button variant="outline" size="sm" onClick={saveNote}>
            Save note
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
