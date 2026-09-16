"use client";

import type { DriveStep } from "driver.js";
import { useTourStep } from "@/app/(user)/components/onboarding/useTourStep";

const steps: DriveStep[] = [
  {
    element: "#tour-hero-search",
    popover: {
      title: "Search sportfanszone",
      description: "Find teams, clubs, and topics right from the homepage.",
      side: "bottom",
    },
  },
  {
    element: "#tour-leagues-section",
    popover: {
      title: "Explore Fanszone",
      description: "Browse every league on the platform and jump into your favorite one's clubs.",
      side: "top",
    },
  },
];

export default function HomeTourRunner() {
  useTourStep("home", steps);
  return null;
}
