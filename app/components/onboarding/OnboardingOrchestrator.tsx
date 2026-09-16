"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { UserContext } from "@/app/context/UserContext";
import { Club } from "@/types";
import FanClubsModal from "@/app/components/ui/FanClubsModal";
import ProductTour from "@/app/(user)/components/onboarding/ProductTour";
import { TOUR_STORAGE_KEY } from "@/app/(user)/components/onboarding/useTourStep";

// True if a multi-page tour is already underway on some page (tracked in
// sessionStorage). Prevents a mid-tour page reload from re-triggering
// ProductTour's kickoff, which would yank the user back to the homepage and
// restart the whole tour instead of letting the current page resume it.
function isTourInProgress(): boolean {
  try {
    const raw = sessionStorage.getItem(TOUR_STORAGE_KEY);
    if (!raw) return false;
    return !!JSON.parse(raw)?.active;
  } catch {
    return false;
  }
}

// Runs globally so onboarding (club-selection modal + product tour) still
// fires no matter which page a freshly-registered/signed-in user lands on.
export default function OnboardingOrchestrator() {
  const { user, setUser } = useContext(UserContext);
  const pathname = usePathname();
  const [showOnboardingClubs, setShowOnboardingClubs] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const decidedRef = useRef(false);

  const isExempt = pathname?.startsWith("/auth") || pathname?.startsWith("/admin");

  useEffect(() => {
    if (!user || decidedRef.current || isExempt) return;
    decidedRef.current = true;

    if ((user.FannedClubs?.length ?? 0) === 0 && !user.hasSkippedClubPrompt) {
      setShowOnboardingClubs(true);
    } else if (!user.hasSeenProductTour && !isTourInProgress()) {
      setShowTour(true);
    }
  }, [user, isExempt]);

  const handleOnboardingClubsClose = () => {
    setShowOnboardingClubs(false);
    if (user && !user.hasSeenProductTour && !isTourInProgress()) {
      setShowTour(true);
    }
  };

  const handleOnboardingFanChange = (club: Club, fanned: boolean) => {
    if (!user) return;
    const FannedClubs = fanned
      ? [...(user.FannedClubs || []).filter((c) => c.id !== club.id), club]
      : (user.FannedClubs || []).filter((c) => c.id !== club.id);
    setUser({ ...user, FannedClubs });
  };

  if (isExempt) return null;

  return (
    <>
      <FanClubsModal
        isOpen={showOnboardingClubs}
        onClose={handleOnboardingClubsClose}
        isOnboarding
        onFanChange={handleOnboardingFanChange}
      />
      <ProductTour run={showTour} onFinish={() => setShowTour(false)} />
    </>
  );
}
