import type {
  FoodItem,
  NormalizedHouseholdInput,
} from "../../types/recommendation.ts";

export type FilterResult = {
  eligible: FoodItem[];
  filteredOutCount: number;
  filteredOutReasons: string[];
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractionTerms(value: string): string[] {
  return normalizeText(value)
    .replace(/\b(alergi|pantangan|hindari|tidak suka|tanpa)\b/g, " ")
    .split(/[,;]| dan | atau /)
    .flatMap((part) => part.trim().split(/\s+/))
    .filter((term) => term.length >= 3);
}

function matchesTerm(item: FoodItem, term: string): boolean {
  const searchable = normalizeText(
    [
      item.name,
      item.groupLabel,
      item.category,
      ...item.tags,
      ...item.allergenTags,
    ].join(" "),
  );
  return searchable.includes(term);
}

export function filterFoodDataset(
  dataset: FoodItem[],
  input: NormalizedHouseholdInput,
): FilterResult {
  const excludedTerms = [
    ...extractionTerms(input.allergyText),
    ...extractionTerms(input.specialNotes),
  ];
  const preferenceExclusions = normalizeText(input.preferences)
    .split(/[,;]/)
    .flatMap((part) => {
      const match = part.match(
        /(?:tidak suka|hindari|tanpa)\s+(.+)/,
      );
      return match ? extractionTerms(match[1]) : [];
    });
  const allExclusions = [...excludedTerms, ...preferenceExclusions];
  const reasons: string[] = [];
  const eligible: FoodItem[] = [];

  for (const item of dataset) {
    if (
      !Number.isFinite(item.estimatedPricePerUnit) ||
      item.estimatedPricePerUnit <= 0
    ) {
      reasons.push(`${item.name}: harga estimasi tidak tersedia.`);
      continue;
    }

    const matchedExclusion = allExclusions.find((term) =>
      matchesTerm(item, term),
    );
    if (matchedExclusion) {
      reasons.push(
        `${item.name}: disaring berdasarkan pantangan, alergi, atau preferensi yang tidak dipilih (${matchedExclusion}).`,
      );
      continue;
    }

    eligible.push(item);
  }

  return {
    eligible,
    filteredOutCount: dataset.length - eligible.length,
    filteredOutReasons: reasons,
  };
}
