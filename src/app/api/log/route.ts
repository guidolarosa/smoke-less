import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireUser();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 30);

    const logs = await prisma.smokingLog.findMany({
      where: { userId: user.id, date: { gte: weekAgo } },
      orderBy: { date: "asc" },
    });
    return NextResponse.json(logs);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const { count, note, enjoyedCount, automaticCount } = body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await prisma.smokingLog.findFirst({
      where: { userId: user.id, date: today },
    });

    if (existing) {
      const updated = await prisma.smokingLog.update({
        where: { id: existing.id },
        data: {
          count: count ?? existing.count,
          note: note !== undefined ? note : existing.note,
          enjoyedCount: enjoyedCount ?? existing.enjoyedCount,
          automaticCount: automaticCount ?? existing.automaticCount,
        },
      });
      return NextResponse.json(updated);
    }

    const log = await prisma.smokingLog.create({
      data: {
        userId: user.id,
        date: today,
        count: count ?? 0,
        note: note || null,
        enjoyedCount: enjoyedCount ?? null,
        automaticCount: automaticCount ?? null,
      },
    });
    return NextResponse.json(log);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
