import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const sequences = await prisma.sequence.findMany({
    include: {
      steps: { orderBy: { order: "asc" } },
      campaigns: {
        include: {
          _count: { select: { leads: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(sequences);
}

export async function POST(request: NextRequest) {
  try {
    const { name, steps } = await request.json();

    if (!name || !Array.isArray(steps) || steps.length === 0) {
      return NextResponse.json(
        { error: "name and steps array are required" },
        { status: 400 }
      );
    }

    const sequence = await prisma.sequence.create({
      data: {
        name,
        steps: {
          create: steps.map(
            (
              step: { subject: string; body: string; delayDays: number },
              index: number
            ) => ({
              order: index + 1,
              subject: step.subject,
              body: step.body,
              delayDays: step.delayDays || 1,
            })
          ),
        },
      },
      include: {
        steps: { orderBy: { order: "asc" } },
      },
    });

    return NextResponse.json(sequence, { status: 201 });
  } catch (error) {
    console.error("Create sequence error:", error);
    return NextResponse.json(
      { error: "Failed to create sequence" },
      { status: 500 }
    );
  }
}
