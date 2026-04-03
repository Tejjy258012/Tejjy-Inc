/**
 * USASpending.gov API v2 client (no API key required)
 * Docs: https://api.usaspending.gov/docs/
 *
 * Fetches recently-awarded federal contracts in AEC sectors.
 * NAICS codes relevant to Tejjy Inc:
 *   236220 – Commercial & Institutional Building Construction
 *   237310 – Highway, Street & Bridge Construction
 *   237990 – Other Heavy & Civil Engineering Construction
 *   541310 – Architectural Services
 *   541330 – Engineering Services
 *   541340 – Drafting Services
 *   541350 – Building Inspection Services
 *   541370 – Surveying & Mapping Services
 */

const BASE_URL =
  process.env.USASPENDING_BASE_URL ?? "https://api.usaspending.gov";

export interface UsaSpendingAward {
  Award_ID: string;
  Recipient_Name: string;
  "Award Amount": number;
  "Start Date": string;
  "End Date"?: string;
  Contract_Award_Type: string;
  "Award Type": string;
  "Awarding Agency": string;
  "Awarding Sub Agency"?: string;
  Description: string;
  "Place of Performance City Code"?: string;
  "Place of Performance State Code"?: string;
  "Place of Performance Zip5"?: string;
  "Recipient Address Line 1"?: string;
  "Recipient City Name"?: string;
  "Recipient State Code"?: string;
  "Recipient Zip Code"?: string;
  "Recipient Phone Number"?: string;
  "Recipient Parent Name"?: string;
  "NAICS Code"?: string;
  "NAICS Description"?: string;
  "PSC Code"?: string;
  "PSC Description"?: string;
  "Contract Number"?: string;
  generated_internal_id?: string;
}

interface SpendingSearchResponse {
  limit: number;
  results: UsaSpendingAward[];
  page_metadata: {
    page: number;
    next: number | null;
    previous: number | null;
    hasNext: boolean;
    hasPrevious: boolean;
    total: number;
    count: number;
  };
}

const AEC_NAICS = [
  "236220",
  "237310",
  "237990",
  "541310",
  "541330",
  "541340",
  "541350",
  "541370",
];

function getIso(daysBack: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysBack);
  return d.toISOString().split("T")[0];
}

async function fetchSpendingPage(
  dateFrom: string,
  page = 1,
  limit = 100
): Promise<SpendingSearchResponse> {
  const dateTo = new Date().toISOString().split("T")[0];

  const body = {
    filters: {
      award_type_codes: ["A", "B", "C", "D"], // Contract types
      date_range_type: "action_date",
      time_period: [{ start_date: dateFrom, end_date: dateTo }],
      naics_codes: { require: AEC_NAICS },
    },
    fields: [
      "Award ID",
      "Recipient Name",
      "Award Amount",
      "Start Date",
      "End Date",
      "Contract Award Type",
      "Award Type",
      "Awarding Agency",
      "Awarding Sub Agency",
      "Description",
      "Place of Performance City Code",
      "Place of Performance State Code",
      "Place of Performance Zip5",
      "Recipient Address Line 1",
      "Recipient City Name",
      "Recipient State Code",
      "Recipient Zip Code",
      "Recipient Phone Number",
      "Recipient Parent Name",
      "NAICS Code",
      "NAICS Description",
      "PSC Code",
      "PSC Description",
      "Contract Number",
      "generated_internal_id",
    ],
    page,
    limit,
    sort: "Start Date",
    order: "desc",
  };

  const res = await fetch(`${BASE_URL}/api/v2/search/spending_by_award/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `USASpending API error ${res.status}: ${text.slice(0, 200)}`
    );
  }

  const data = await res.json();
  // Normalize field names — API returns nested result objects
  const results: UsaSpendingAward[] = (data.results ?? []).map(
    (r: Record<string, unknown>) => ({
      Award_ID: r["Award ID"] ?? r["Award_ID"] ?? "",
      Recipient_Name: r["Recipient Name"] ?? r["Recipient_Name"] ?? "",
      "Award Amount": Number(r["Award Amount"] ?? 0),
      "Start Date": String(r["Start Date"] ?? ""),
      "End Date": r["End Date"] ? String(r["End Date"]) : undefined,
      Contract_Award_Type: String(r["Contract Award Type"] ?? ""),
      "Award Type": String(r["Award Type"] ?? ""),
      "Awarding Agency": String(r["Awarding Agency"] ?? ""),
      "Awarding Sub Agency": r["Awarding Sub Agency"]
        ? String(r["Awarding Sub Agency"])
        : undefined,
      Description: String(r["Description"] ?? ""),
      "Place of Performance City Code": r["Place of Performance City Code"]
        ? String(r["Place of Performance City Code"])
        : undefined,
      "Place of Performance State Code": r["Place of Performance State Code"]
        ? String(r["Place of Performance State Code"])
        : undefined,
      "Place of Performance Zip5": r["Place of Performance Zip5"]
        ? String(r["Place of Performance Zip5"])
        : undefined,
      "Recipient Address Line 1": r["Recipient Address Line 1"]
        ? String(r["Recipient Address Line 1"])
        : undefined,
      "Recipient City Name": r["Recipient City Name"]
        ? String(r["Recipient City Name"])
        : undefined,
      "Recipient State Code": r["Recipient State Code"]
        ? String(r["Recipient State Code"])
        : undefined,
      "Recipient Zip Code": r["Recipient Zip Code"]
        ? String(r["Recipient Zip Code"])
        : undefined,
      "Recipient Phone Number": r["Recipient Phone Number"]
        ? String(r["Recipient Phone Number"])
        : undefined,
      "Recipient Parent Name": r["Recipient Parent Name"]
        ? String(r["Recipient Parent Name"])
        : undefined,
      "NAICS Code": r["NAICS Code"] ? String(r["NAICS Code"]) : undefined,
      "NAICS Description": r["NAICS Description"]
        ? String(r["NAICS Description"])
        : undefined,
      "PSC Code": r["PSC Code"] ? String(r["PSC Code"]) : undefined,
      "PSC Description": r["PSC Description"]
        ? String(r["PSC Description"])
        : undefined,
      "Contract Number": r["Contract Number"]
        ? String(r["Contract Number"])
        : undefined,
      generated_internal_id: r["generated_internal_id"]
        ? String(r["generated_internal_id"])
        : undefined,
    })
  );

  return {
    limit: data.limit ?? limit,
    results,
    page_metadata: data.page_metadata ?? {
      page,
      next: null,
      previous: null,
      hasNext: false,
      hasPrevious: false,
      total: results.length,
      count: results.length,
    },
  };
}

export async function fetchUsaSpendingAwards(
  daysBack = 7
): Promise<UsaSpendingAward[]> {
  const dateFrom = getIso(daysBack);
  const all: UsaSpendingAward[] = [];

  try {
    const first = await fetchSpendingPage(dateFrom, 1, 100);
    all.push(...first.results);

    const totalPages = Math.ceil(
      (first.page_metadata.total ?? first.results.length) / 100
    );
    const maxPages = Math.min(totalPages, 5); // cap at 500

    for (let p = 2; p <= maxPages; p++) {
      const page = await fetchSpendingPage(dateFrom, p, 100);
      all.push(...page.results);
    }
  } catch (err) {
    console.error("[usaspending] Fetch error:", err);
  }

  return all;
}
