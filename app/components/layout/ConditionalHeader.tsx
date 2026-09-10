"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";

/**
 * Conditional Header component that changes theme based on route
 * - Homepage ("/") uses transparent theme (white text for slider background)
 * - Other pages use light theme (dark text for white backgrounds)
 */
export default function ConditionalHeader() {
  const pathname = usePathname();
  const isHomepage = pathname === "/";
  
  return <Header theme={isHomepage ? "transparent" : "light"} />;
}







