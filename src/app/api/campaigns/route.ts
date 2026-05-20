import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { sequenceId, name, leadIds } = await request.json();

    if (!sequenceId || !name || !Array.isArray(leadIds) || leadIds.length === 0) {
      return NextResponse.json(
        { error: "sequenceId, name, and leadIds array are required" },
        { status: 400 }
      );
    }

    const campaign = await prisma.campaign.create({
      data: {
        sequenceId,
        name,
        leads: {
          create: leadIds.map((leadId: number) => ({
            leadId,
            status: "pending",
          })),
        },
      },
      include: {
        leads: {
          include: {
            lead: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });

    return NextResponse.json(campaign, { status: 201 });
  } catch (error) {
    console.error("Create campaign error:", error);
    return NextResponse.json(
      { error: "Failed to create campaign" },
      { status: 500 }
    );
  }
}
