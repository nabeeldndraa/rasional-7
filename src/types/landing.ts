export type IconName =
  | "profile"
  | "location"
  | "budget"
  | "planner"
  | "shopping"
  | "analysis"
  | "simulation"
  | "adaptive"
  | "food-security"
  | "consumer";

export type FeatureItem = {
  title: string;
  description: string;
  icon: IconName;
};

export type ApproachStep = {
  title: string;
  description: string;
};
