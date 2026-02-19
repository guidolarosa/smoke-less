"use client";

import { useEffect, useState, useCallback } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PHASE_LABELS, PHASE_DESCRIPTIONS, type Phase } from "@/lib/phase";

type UserData = {
  name: string | null;
  email: string | null;
  phase: string;
  baselineCigs: number | null;
  softCap: number | null;
};

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [softCap, setSoftCap] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchUser = useCallback(() => {
    fetch("/api/user")
      .then((r) => r.json())
      .then((d) => {
        setUser(d);
        setSoftCap(d.softCap?.toString() ?? "");
      });
  }, []);

  useEffect(() => { fetchUser(); }, [fetchUser]);

  async function updatePhase(phase: string) {
    setSaving(true);
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phase,
        ...(phase === "QUIT" ? { quitDate: new Date().toISOString() } : {}),
      }),
    });
    fetchUser();
    setSaving(false);
    router.refresh();
  }

  async function saveSoftCap() {
    setSaving(true);
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ softCap: softCap ? parseInt(softCap) : null }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (!user) {
    return (
      <div className="p-4 max-w-lg mx-auto flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-semibold">Settings</h1>
      </div>

      {/* Account */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {user.name && <p className="text-sm">{user.name}</p>}
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </CardContent>
      </Card>

      {/* Phase */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Current phase</CardTitle>
          <CardDescription>
            {PHASE_DESCRIPTIONS[user.phase as Phase] || ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {(["PREPARATION", "TRANSITION", "QUIT"] as Phase[]).map((p) => (
            <Button
              key={p}
              variant={user.phase === p ? "default" : "outline"}
              className="w-full justify-start"
              disabled={saving}
              onClick={() => updatePhase(p)}
            >
              {PHASE_LABELS[p]}
              {user.phase === p && <span className="ml-auto text-xs opacity-70">current</span>}
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Soft cap */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Soft daily cap</CardTitle>
          <CardDescription>
            A gentle target — never enforced. Leave empty to remove.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2 items-end">
            <div className="flex-1 space-y-1">
              <Label htmlFor="softcap" className="text-xs text-muted-foreground">Cigarettes/day</Label>
              <Input
                id="softcap"
                type="number"
                min={0}
                value={softCap}
                onChange={(e) => setSoftCap(e.target.value)}
                placeholder="e.g. 8"
              />
            </div>
            <Button onClick={saveSoftCap} disabled={saving}>
              {saved ? "Saved" : "Save"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Baseline */}
      {user.baselineCigs != null && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Baseline</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {user.baselineCigs} cigarettes/day when you started.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Sign out */}
      <Card className="border-dashed">
        <CardContent className="pt-6">
          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
