import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const pipeline = await prisma.pipeline.findFirst({
    where: { id: 1 },
    include: {
      stages: {
        orderBy: { order: "asc" },
        include: {
          deals: {
            include: {
              lead: {
                select: { id: true, name: true, phone: true, email: true, website: true },
              },
            },
            orderBy: { updatedAt: "desc" },
          },
        },
      },
    },
  });

  if (!pipeline) {
    return NextResponse.json({ error: "No pipeline found" }, { status: 404 });
  }

  return NextResponse.json(pipeline);
}
