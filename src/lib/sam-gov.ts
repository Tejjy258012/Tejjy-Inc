/**
 * SAM.gov Opportunities API v2 client
 * Docs: https://open.gsa.gov/api/opportunities-api/
 *
 * Fetches recently-awarded federal contracts relevant to AEC services.
 * PSC codes:  C = Architect & Engineering Services
 *             Y = Construction of Structures and Facilities
 *             Z = Maintenance, Repair, or Alteration of Real Property
 * NAICS codes relevant to Tejjy Inc services are also used as secondary filters.
 */

export interface SamGovOpportunity {
  noticeId: string;
  title: string;
  solicitationNumber?: string;
  fullParentPathName?: string;
  organizationHierarchy?: { name: string }[];
  postedDate?: string;
  type?: string;
  baseType?: string;
  archiveType?: string;
  description?: string;
  naicsCode?: string;
  classificationCode?: string;
  active?: string;
  award?: {
    date?: string;
    number?: string;
    amount?: string | number;
    awardee?: {
      name?: string;
      ueiSAM?: string;
      location?: {
        streetAddress?: string;
        city?: { name?: string };
        state?: { code?: string };
        zip?: string;
        countryCode?: string;
      };
    };
  };
  placeOfPerformance?: {
    city?: { name?: string; code?: string };
    state?: { name?: string; code?: string };
    zip?: string;
    country?: { code?: string };
  };
  pointOfContact?: { type?: string; title?: string; fullName?: string; email?: string; phone?: string }[];
  officeAddress?: {
    city?: string;
    state?: string;
    zipcode?: string;
    countryCode?: string;
  };
  uiLink?: string;
}

interface SamSearchResponse {
  totalRecords: number;
  opportunitiesData: SamGovOpportunity[];
  links?: { rel: string; href: string }[];
}

const SAM_BASE = "https://api.sam.gov/opportunities/v2/search";

// PSC codes covering A&E, Construction, Maintenance & Repair
const AEC_PSC_CODES = ["C", "Y", "Z"];

function buildSamUrl(params: Record<string, string>): string {
  const url = new URL(SAM_BASE);
  for (const [k, v] of Object.entries(params)) {
    if (v) url.searchParams.set(k, v);
  }
  return url.toString();
}

function getDateRange(daysBack = 7): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - daysBack);
  const fmt = (d: Date) =>
    `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;
  return { from: fmt(from), to: fmt(to) };
}

async function fetchPage(
  apiKey: string,
  ptype: string,
  dateRange: { from: string; to: string },
  offset = 0,
  limit = 100
): Promise<SamSearchResponse> {
  const url = buildSamUrl({
    api_key: apiKey,
    ptype,
    postedFrom: dateRange.from,
    postedTo: dateRange.to,
    limit: String(limit),
    offset: String(offset),
    // Only fetch award notices
    ntype: "a",
  });

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`SAM.gov API error ${res.status}: ${text.slice(0, 200)}`);
  }

  return res.json() as Promise<SamSearchResponse>;
}

export async function fetchSamGovAwards(
  daysBack = 7
): Promise<SamGovOpportunity[]> {
  const apiKey = process.env.SAM_GOV_API_KEY;
  if (!apiKey) {
    console.warn("[sam-gov] No SAM_GOV_API_KEY set – skipping SAM.gov fetch");
    return [];
  }

  const dateRange = getDateRange(daysBack);
  const results: SamGovOpportunity[] = [];

  for (const psc of AEC_PSC_CODES) {
    try {
      const first = await fetchPage(apiKey, psc, dateRange, 0, 100);
      results.push(...(first.opportunitiesData ?? []));

      const total = first.totalRecords ?? 0;
      const pages = Math.ceil(total / 100);
      const remaining = Math.min(pages - 1, 4); // max 500 per PSC

      for (let p = 1; p <= remaining; p++) {
        const page = await fetchPage(apiKey, psc, dateRange, p * 100, 100);
        results.push(...(page.opportunitiesData ?? []));
      }
    } catch (err) {
      console.error(`[sam-gov] Failed to fetch PSC ${psc}:`, err);
    }
  }

  return results;
}
