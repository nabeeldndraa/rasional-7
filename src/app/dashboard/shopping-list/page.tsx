import type { Metadata } from "next";
import { ShoppingListExperience } from "@/features/planning/shopping-list-experience";

export const metadata: Metadata = {
  title: "Shopping List — RASIONAL 7.0",
};

export default function ShoppingListPage() {
  return <ShoppingListExperience />;
}
