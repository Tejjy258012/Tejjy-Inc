import { v4 as uuidv4 } from "uuid";
import type { Lead } from "@/types";
import type { SamGovOpportunity } from "./sam-gov";
import type { UsaSpendingAward } from "./usaspending";

const NAICS_LABELS: Record<string, string> = {
  "236220": "Commercial & Institutional Building Construction",
  "237310": "Highway, Street & Bridge Construction",
  "237990": "Other Heavy & Civil Engineering Construction",
  "541310": "Architectural Services",
  "541330": "Engineering Services",
  "541340": "Drafting Services",
  "541350": "Building Inspection Services",
  "541370": "Surveying & Mapping Services",
};

const PSC_CATEGORIES: Record<string, string> = {
  C: "Architect & Engineering Services",
  Y: "Construction",
  Z: "Maintenance, Repair & Alteration",
};

function naicsToCategory(naics?: string, psc?: string): string {
  if (naics && NAICS_LABELS[naics]) return NAICS_LABELS[naics];
  if (psc) {
    const prefix = psc.charAt(0).toUpperCase();
    if (PSC_CATEGORIES[prefix]) return PSC_CATEGORIES[prefix];
  }
  return "General Construction";
}

export function transformSamGovOpportunity(opp: SamGovOpportunity): Lead | null {
  // Only process award notices with an award block
  if (!opp.award) return null;

  const now = new Date().toISOString();
  const poc = opp.pointOfContact?.find((p) => p.type === "primary") ?? opp.pointOfContact?.[0];

  const amount =
    typeof opp.award.amount === "number"
      ? opp.award.amount
      : opp.award.amount
      ? parseFloat(String(opp.award.amount).replace(/[^0-9.]/g, ""))
      : undefined;

  return {
    id: uuidv4(),
    source: "sam_gov",
    sourceId: opp.noticeId,

    projectName: opp.title ?? "Untitled Project",
    description: opp.description ?? "",
    category: naicsToCategory(opp.naicsCode, opp.classificationCode),
    naicsCode: opp.naicsCode,
    pscCode: opp.classificationCode,

    awardDate: opp.award.date ?? opp.postedDate ?? now.split("T")[0],
    awardAmount: isNaN(amount ?? NaN) ? undefined : amount,
    contractNumber: opp.award.number,
    solicitationNumber: opp.solicitationNumber,

    placeOfPerformance: {
      city: opp.placeOfPerformance?.city?.name,
      state: opp.placeOfPerformance?.state?.code,
      zip: opp.placeOfPerformance?.zip,
    },

    awardee: {
      name: opp.award.awardee?.name ?? "Unknown Awardee",
      uei: opp.award.awardee?.ueiSAM,
      address: opp.award.awardee?.location?.streetAddress,
      city: opp.award.awardee?.location?.city?.name,
      state: opp.award.awardee?.location?.state?.code,
      zip: opp.award.awardee?.location?.zip,
    },

    agency: opp.fullParentPathName
      ? {
          name: opp.fullParentPathName.split("::").pop() ?? opp.fullParentPathName,
          office: opp.officeAddress?.city,
          contactName: poc?.fullName,
          contactEmail: poc?.email,
          contactPhone: poc?.phone,
        }
      : undefined,

    status: "new",
    tags: [],
    createdAt: now,
    updatedAt: now,
    fetchedAt: now,
  };
}

export function transformUsaSpendingAward(award: UsaSpendingAward): Lead {
  const now = new Date().toISOString();

  return {
    id: uuidv4(),
    source: "usaspending",
    sourceId: award.Award_ID ?? award.generated_internal_id,

    projectName:
      award.Description
        ? award.Description.slice(0, 120)
        : `Contract ${award["Contract Number"] ?? award.Award_ID}`,
    description: award.Description ?? "",
    category: naicsToCategory(award["NAICS Code"], award["PSC Code"]),
    naicsCode: award["NAICS Code"],
    pscCode: award["PSC Code"],

    awardDate: award["Start Date"] ?? now.split("T")[0],
    awardAmount: award["Award Amount"] || undefined,
    contractNumber: award["Contract Number"] ?? award.Award_ID,

    placeOfPerformance: {
      city: award["Place of Performance City Code"],
      state: award["Place of Performance State Code"],
      zip: award["Place of Performance Zip5"],
    },

    awardee: {
      name: award.Recipient_Name ?? "Unknown Awardee",
      address: award["Recipient Address Line 1"],
      city: award["Recipient City Name"],
      state: award["Recipient State Code"],
      zip: award["Recipient Zip Code"],
      phone: award["Recipient Phone Number"],
    },

    agency: award["Awarding Agency"]
      ? {
          name: award["Awarding Agency"],
          office: award["Awarding Sub Agency"],
        }
      : undefined,

    status: "new",
    tags: [],
    createdAt: now,
    updatedAt: now,
    fetchedAt: now,
  };
}
