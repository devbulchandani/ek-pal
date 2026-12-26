import type { Metadata } from "next";
import { RulesView } from "@/components/rules-view";

export const metadata: Metadata = {
  title: "Rules & settings — Ek Pal",
  description:
    "The default pause rules, your savings goal, the language picker and local reset controls for Ek Pal.",
};

export default function RulesPage() {
  return <RulesView />;
}
