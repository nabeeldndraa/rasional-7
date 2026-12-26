import type { Metadata } from "next";
import { MealPlannerExperience } from "@/features/planning/meal-planner-experience";

export const metadata: Metadata = {
  title: "Meal Planner — RASIONAL 7.0",
};

export default function MealPlannerPage() {
  return <MealPlannerExperience />;
}
