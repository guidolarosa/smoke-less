import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const { cigsPerDay, rolledOrFactory, yearsSmoking, quitReason, readinessLevel } = body;

    let phase = "PREPARATION";
    if (readinessLevel === "ready_soon" || readinessLevel === "ready") {
      phase = "TRANSITION";
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        onboardingDone: true,
        cigsPerDay: cigsPerDay ?? null,
        baselineCigs: cigsPerDay ?? null,
        rolledOrFactory: rolledOrFactory ?? null,
        yearsSmoking: yearsSmoking ?? null,
        quitReason: quitReason ?? null,
        readinessLevel: readinessLevel ?? null,
        phase,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
