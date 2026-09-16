import React, { Suspense } from "react";
import TopicsPageSkeleton from "@/app/(pages)/components/topics/TopicsPageSkeleton";

export default function TrendingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={<TopicsPageSkeleton />}>{children}</Suspense>
    </>
  );
}
