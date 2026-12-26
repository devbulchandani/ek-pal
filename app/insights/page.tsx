import type { Metadata } from "next";
import { InsightsView } from "@/components/insights-view";

export const metadata: Metadata = {
  title: "Insights — Ek Pal",
  description:
    "Saved total, goal progress, paused count, skip rate, top trigger and the weekly voice recap — stored only on this device.",
};

export default function InsightsPage() {
  return <InsightsView />;
}
