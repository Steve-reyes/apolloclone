import puppeteer from "puppeteer";

export interface ScrapedLead {
  name: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  rating: number | null;
  reviewsCount: number | null;
  source: string;
  sourceUrl: string | null;
}

export async function scrapeGoogleMaps(
  location: string,
  category: string
): Promise<ScrapedLead[]> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    const query = encodeURIComponent(`${category} in ${location}`);
    await page.goto(
      `https://www.google.com/maps/search/${query}`,
      { waitUntil: "networkidle2", timeout: 30000 }
    );

    await new Promise((r) => setTimeout(r, 3000));

    const leads: ScrapedLead[] = [];
    const seen = new Set<string>();

    const items = await page.$$('[role="article"]');
    for (const item of items.slice(0, 20)) {
      try {
        const name = await item.$eval(
          ".fontHeadlineSmall",
          (el) => el.textContent?.trim() || ""
        );

        if (!name || seen.has(name)) continue;
        seen.add(name);

        const address = await item.$eval(
          '[data-item-id^="address"]',
          (el) => el.textContent?.trim() || null
        ).catch(() => null);

        const phone = await item.$eval(
          '[data-item-id*="phone"]',
          (el) => el.textContent?.trim() || null
        ).catch(() => null);

        const website = await item.$eval(
          '[data-item-id*="authority"]',
          (el) => el.getAttribute("href") || null
        ).catch(() => null);

        const ratingEl = await item.$(".fontBodyMedium > span[aria-hidden]");
        const ratingText = await ratingEl
          ?.evaluate((el) => el.textContent?.trim())
          .catch(() => null);
        const rating = ratingText ? parseFloat(ratingText) : null;

        leads.push({
          name,
          phone,
          email: null,
          website,
          address,
          rating,
          reviewsCount: null,
          source: "google_maps",
          sourceUrl: `https://www.google.com/maps/search/${query}`,
        });
      } catch {
        continue;
      }
    }

    return leads;
  } finally {
    await browser.close();
  }
}

export async function scrapeYellowPages(
  location: string,
  category: string
): Promise<ScrapedLead[]> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    const query = encodeURIComponent(`${category} ${location}`);
    await page.goto(
      `https://www.yellowpages.com/search?search_terms=${query}&geo_location_terms=${encodeURIComponent(location)}`,
      { waitUntil: "networkidle2", timeout: 30000 }
    );

    await new Promise((r) => setTimeout(r, 3000));

    const leads: ScrapedLead[] = [];
    const seen = new Set<string>();

    const items = await page.$$(".result");
    for (const item of items.slice(0, 20)) {
      try {
        const name = await item.$eval(
          ".business-name span",
          (el) => el.textContent?.trim() || ""
        );

        if (!name || seen.has(name)) continue;
        seen.add(name);

        const phone = await item.$eval(
          ".phone",
          (el) => el.textContent?.trim() || null
        ).catch(() => null);

        const website = await item
          .$eval(".track-visit-website", (el) => el.getAttribute("href"))
          .catch(() => null);

        const address = await item
          .$eval(".street-address", (el) => el.textContent?.trim() || null)
          .catch(() => null);

        leads.push({
          name,
          phone,
          email: null,
          website,
          address,
          rating: null,
          reviewsCount: null,
          source: "yellow_pages",
          sourceUrl: `https://www.yellowpages.com/search?search_terms=${query}`,
        });
      } catch {
        continue;
      }
    }

    return leads;
  } finally {
    await browser.close();
  }
}

export async function scrapeLeads(
  location: string,
  category: string,
  sources: string[]
): Promise<ScrapedLead[]> {
  const allLeads: ScrapedLead[] = [];
  const seen = new Set<string>();

  for (const source of sources) {
    let leads: ScrapedLead[] = [];
    if (source === "google_maps") {
      leads = await scrapeGoogleMaps(location, category);
    } else if (source === "yellow_pages") {
      leads = await scrapeYellowPages(location, category);
    }

    for (const lead of leads) {
      const key = lead.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        allLeads.push(lead);
      }
    }
  }

  return allLeads;
}
