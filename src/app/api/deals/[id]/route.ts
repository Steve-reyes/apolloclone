import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const deal = await prisma.deal.update({
      where: { id: parseInt(id) },
      data: {
        ...(body.value !== undefined && { value: body.value }),
        ...(body.notes !== undefined && { notes: body.notes }),
        ...(body.expectedCloseDate !== undefined && {
          expectedCloseDate: body.expectedCloseDate
            ? new Date(body.expectedCloseDate)
            : null,
        }),
      },
      include: {
        lead: {
          select: { id: true, name: true, phone: true, email: true, website: true },
        },
      },
    });

    return NextResponse.json(deal);
  } catch (error) {
    console.error("Update deal error:", error);
    return NextResponse.json(
      { error: "Failed to update deal" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.deal.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Delete deal error:", error);
    return NextResponse.json(
      { error: "Failed to delete deal" },
      { status: 500 }
    );
  }
}
