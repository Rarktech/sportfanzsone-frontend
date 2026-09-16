"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { driver, type DriveStep, type Driver } from "driver.js";
import "driver.js/dist/driver.css";
import clientFetcher from "@/lib/clientFetcher";

export const TOUR_STORAGE_KEY = "sfz_tour_state";

// How long/often to keep retrying before giving up on a page. Anchors can
// legitimately not exist yet on first render for two reasons: (1) the global
// OnboardingOrchestrator may write the tour's sessionStorage state slightly
// after this page has already mounted, and (2) a page's own anchor (e.g. a
// heading only rendered once its data fetch resolves) may not be in the DOM
// yet either. Both resolve within a second or two in practice.
const RETRY_INTERVAL_MS = 200;
const MAX_RETRIES = 25; // ~5s

export type TourPage = "home" | "leagues" | "clubs" | "topics" | "dashboard";

const PAGE_ORDER: TourPage[] = ["home", "leagues", "clubs", "topics", "dashboard"];
const PAGE_ROUTES: Record<TourPage, string> = {
  home: "/",
  leagues: "/leagues",
  clubs: "/clubs",
  topics: "/topics",
  dashboard: "/user/dashboard",
};

const DOMAIN = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";

// Same breakpoint as hooks/use-mobile.ts and the md:flex sidebars this tour
// has to work around, so "mobile" here means the same thing app-wide.
const MOBILE_BREAKPOINT = 768;

type TourState = { active: boolean; page: TourPage };

function readState(): TourState | null {
  try {
    const raw = sessionStorage.getItem(TOUR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.active || !PAGE_ORDER.includes(parsed.page)) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface UseTourStepOptions {
  // Alternate step list used when the viewport is narrower than
  // MOBILE_BREAKPOINT — for anchors that live behind a mobile-only toggle
  // (e.g. a sidebar that's `hidden md:flex`) instead of always on-screen.
  mobileSteps?: DriveStep[];
  // Optional override for the URL used when advancing to the next page (e.g.
  // leagues -> clubs needs a `?league=<id>` query param instead of the bare
  // default route). Falls back to PAGE_ROUTES[nextPage] when omitted/empty.
  resolveNextUrl?: () => string | null | undefined;
}

// Runs a page's segment of the multi-page product tour when sessionStorage
// says it's this page's turn, and hands off to the next page (or marks the
// whole tour complete on the final page) when the user clicks through the
// last step. See ProductTour.tsx for how the tour gets kicked off initially.
export function useTourStep(page: TourPage, steps: DriveStep[], options?: UseTourStepOptions) {
  const router = useRouter();
  const startedRef = useRef(false);
  const driverRef = useRef<Driver | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { mobileSteps, resolveNextUrl } = options || {};

  useEffect(() => {
    const countExisting = (candidateSteps: DriveStep[]) =>
      candidateSteps.filter((step) => {
        if (typeof step.element !== "string") return true;
        return !!document.querySelector(step.element);
      });

    // `isFinalAttempt`: once retries are exhausted, commit with whatever
    // anchors exist rather than waiting forever — a page like the dashboard
    // renders its header (create-post/notifications) immediately but its
    // sidebar cards (fan-clubs/leagues-follow/clubs-follow) a beat later via
    // their own data fetch, so we don't want to lock in a partial step list
    // the moment the *first* anchor appears.
    const tryStart = (isFinalAttempt: boolean) => {
      if (startedRef.current) return;
      const state = readState();
      if (!state || state.page !== page) return;

      // Decided synchronously here (not via a stateful media-query hook) so
      // this check already has the right answer the instant it can run — a
      // hook like useIsMobile() only resolves on a second render.
      const isMobile = typeof window !== "undefined" && window.innerWidth < MOBILE_BREAKPOINT;
      const candidateSteps = isMobile && mobileSteps ? mobileSteps : steps;

      // Pre-filter to steps whose anchor actually exists in the DOM right
      // now. driver.js's own `skipMissingElement` would otherwise skip these
      // at click-time, but its internal "is this reachable step the last
      // one" check isn't exposed consistently via the public `isLastStep()`
      // API — filtering ourselves keeps "last index of this array"
      // authoritative for our own advance-vs-moveNext decision below.
      const activeSteps = countExisting(candidateSteps);
      const allPresent = activeSteps.length === candidateSteps.length;
      if (activeSteps.length === 0) return;
      if (!allPresent && !isFinalAttempt) return; // keep waiting for the rest
      startedRef.current = true;

      const pageIndex = PAGE_ORDER.indexOf(page);
      const nextPage = PAGE_ORDER[pageIndex + 1];

      let isDestroyed = false;
      const safeDestroy = () => {
        if (isDestroyed) return;
        isDestroyed = true;
        driverRef.current?.destroy();
      };

      const advance = () => {
        if (nextPage) {
          const url = resolveNextUrl?.() || PAGE_ROUTES[nextPage];
          sessionStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify({ active: true, page: nextPage }));
          router.push(url);
        } else {
          sessionStorage.removeItem(TOUR_STORAGE_KEY);
          clientFetcher(`${DOMAIN}/api/user/complete_tour`, "POST").catch((err) => {
            console.error("Failed to mark product tour as complete:", err);
          });
          safeDestroy();
        }
      };

      // Attach the advance-or-moveNext decision to every step, not just the
      // array's last index: `skipMissingElement` can make driver.js treat an
      // earlier step as the effective last one (showing "Done" instead of
      // "Next") when a later step's anchor isn't in the DOM, and only the
      // step actually being clicked through knows whether it's really last.
      const finalSteps: DriveStep[] = activeSteps.map((step) => ({
        ...step,
        popover: {
          ...step.popover,
          onNextClick: () => {
            if (driverRef.current?.isLastStep()) {
              advance();
            } else {
              driverRef.current?.moveNext();
            }
          },
        },
      }));

      driverRef.current = driver({
        showProgress: true,
        allowClose: true,
        skipMissingElement: true,
        popoverClass: "sfz-tour-popover",
        steps: finalSteps,
        onCloseClick: () => {
          sessionStorage.removeItem(TOUR_STORAGE_KEY);
          safeDestroy();
        },
      });

      // Small delay so post-navigation DOM (especially after a route push) has painted.
      timeoutRef.current = setTimeout(() => driverRef.current?.drive(), 150);
    };

    tryStart(false);

    let retries = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    if (!startedRef.current) {
      intervalId = setInterval(() => {
        retries += 1;
        const isFinalAttempt = retries >= MAX_RETRIES;
        tryStart(isFinalAttempt);
        if (startedRef.current || isFinalAttempt) {
          if (intervalId) clearInterval(intervalId);
        }
      }, RETRY_INTERVAL_MS);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      driverRef.current?.destroy();
      driverRef.current = null;
      // React StrictMode's dev-mode mount->cleanup->mount double-invoke would
      // otherwise cancel the very first drive() (its setTimeout never fires
      // before cleanup runs) and then permanently block retrying, since
      // startedRef would already be true. Resetting here lets the second
      // (real) invocation try again; harmless on a genuine unmount since the
      // interval above is already cleared and nothing else calls tryStart.
      startedRef.current = false;
    };
    // `page`/`steps`/`router` are effectively fixed for the lifetime of a page
    // component's mount; re-running this on every re-render would destroy an
    // in-progress tour, so intentionally only key off `page`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);
}
