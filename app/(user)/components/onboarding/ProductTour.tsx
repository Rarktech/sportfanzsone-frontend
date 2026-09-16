"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { TOUR_STORAGE_KEY } from "./useTourStep";

interface ProductTourProps {
  run: boolean;
  onFinish: () => void;
}

// Kicks off the multi-page product tour: writes the initial tour state and
// makes sure the user is on the homepage, where the "home" segment picks it
// up (see useTourStep.ts, which polls briefly for this write). The actual
// driver.js steps run per-page.
export default function ProductTour({ run, onFinish }: ProductTourProps) {
  const startedRef = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!run || startedRef.current) return;
    startedRef.current = true;

    sessionStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify({ active: true, page: "home" }));
    if (pathname !== "/") {
      router.push("/");
    }
    onFinish();
  }, [run, pathname, router, onFinish]);

  return null;
}
