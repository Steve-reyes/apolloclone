import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { leadId, pipelineId, stageId, value, notes, expectedCloseDate } =
      await request.json();

    if (!leadId || !pipelineId || !stageId) {
      return NextResponse.json(
        { error: "leadId, pipelineId, and stageId are required" },
        { status: 400 }
      );
    }

    const deal = await prisma.deal.create({
      data: {
        leadId,
        pipelineId,
        stageId,
        value: value || 0,
        notes,
        expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : null,
      },
      include: {
        lead: {
          select: { id: true, name: true, phone: true, email: true, website: true },
        },
      },
    });

    await prisma.lead.update({
      where: { id: leadId },
      data: { status: "in_pipeline" },
    });

    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    console.error("Create deal error:", error);
    return NextResponse.json({ error: "Failed to create deal" }, { status: 500 });
  }
}
