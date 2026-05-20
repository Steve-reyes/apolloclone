import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { stageId } = await request.json();

    if (!stageId) {
      return NextResponse.json(
        { error: "stageId is required" },
        { status: 400 }
      );
    }

    const deal = await prisma.deal.update({
      where: { id: parseInt(id) },
      data: { stageId },
      include: {
        lead: {
          select: { id: true, name: true, phone: true, email: true, website: true },
        },
      },
    });

    return NextResponse.json(deal);
  } catch (error) {
    console.error("Move deal error:", error);
    return NextResponse.json({ error: "Failed to move deal" }, { status: 500 });
  }
}
