import { NextRequest, NextResponse } from "next/server";
import { scrapeLeads } from "@/lib/scraper";

export async function POST(request: NextRequest) {
  try {
    const { location, category, sources } = await request.json();

    if (!location || !category || !sources || !Array.isArray(sources)) {
      return NextResponse.json(
        { error: "location, category, and sources (array) are required" },
        { status: 400 }
      );
    }

    const validSources = ["google_maps", "yellow_pages"];
    for (const s of sources) {
      if (!validSources.includes(s)) {
        return NextResponse.json(
          { error: `Invalid source: ${s}. Must be one of: ${validSources.join(", ")}` },
          { status: 400 }
        );
      }
    }

    const leads = await scrapeLeads(location, category, sources);

    return NextResponse.json({ leads });
  } catch (error) {
    console.error("Scrape error:", error);
    return NextResponse.json(
      { error: "Failed to scrape leads. Check server logs." },
      { status: 500 }
    );
  }
}
