import type { Metadata } from "next";
import { LabView } from "@/components/lab-view";

export const metadata: Metadata = {
  title: "Voice Lab — Ek Pal",
  description:
    "Beta test harness for Sarvam's latest TTS model: fixed lines for numbers, brands, native scripts, tags and the 500-character boundary, with latency, request IDs, warnings and ratings kept in this browser.",
};

export default function LabPage() {
  return <LabView />;
}
