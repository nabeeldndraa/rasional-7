export type SummaryIcon =
  | "budget"
  | "family"
  | "location"
  | "period"
  | "status";

export type DashboardSummary = {
  label: string;
  value: string;
  helper: string;
  icon: SummaryIcon;
  sourceLabel?: string;
};

export type BudgetAllocation = {
  name: string;
  value: number;
  color: string;
};

export type RecommendationPreviewItem = {
  name: string;
  category: string;
  price: string;
  description: string;
  label: string;
};
