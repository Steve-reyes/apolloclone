import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sequence = await prisma.sequence.findUnique({
    where: { id: parseInt(id) },
    include: {
      steps: { orderBy: { order: "asc" } },
      campaigns: {
        include: {
          leads: {
            include: {
              lead: {
                select: { id: true, name: true, email: true, phone: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!sequence) {
    return NextResponse.json({ error: "Sequence not found" }, { status: 404 });
  }

  return NextResponse.json(sequence);
}
