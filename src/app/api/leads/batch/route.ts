import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { leads } = body;

    if (!Array.isArray(leads) || leads.length === 0) {
      return NextResponse.json(
        { error: "leads array is required" },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(
      leads.map((lead: { name: string; phone?: string; email?: string; website?: string; address?: string; city?: string; state?: string; category?: string; source: string; sourceUrl?: string; rating?: number; reviewsCount?: number }) =>
        prisma.lead.create({ data: lead })
      )
    );

    return NextResponse.json({ leads: created, count: created.length });
  } catch (error) {
    console.error("Batch create error:", error);
    return NextResponse.json(
      { error: "Failed to create leads" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { ids } = await request.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: "ids array is required" },
        { status: 400 }
      );
    }

    await prisma.lead.deleteMany({
      where: { id: { in: ids } },
    });

    return NextResponse.json({ deleted: ids.length });
  } catch (error) {
    console.error("Batch delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete leads" },
      { status: 500 }
    );
  }
}
