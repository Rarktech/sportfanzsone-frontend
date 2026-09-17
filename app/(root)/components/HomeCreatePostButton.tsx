"use client";

import { useContext } from "react";
import { UserContext } from "@/app/context/UserContext";
import CreatePost from "@/app/components/ui/CreatePost";

// Homepage uses a simpler header (Header.tsx) with no Create Post trigger,
// so logged-in users landing here (post-signup/login) get a floating button
// instead. Reuses CreatePost's own trigger markup, which is already
// responsive (icon-only on mobile, icon+label pill on desktop) so the shape
// matches the header's Create Post button exactly on both breakpoints.
export default function HomeCreatePostButton() {
  const { user } = useContext(UserContext);
  if (!user) return null;

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-40 shadow-lg rounded-lg scale-125 sm:scale-150 origin-bottom-right">
      <CreatePost user={user} />
    </div>
  );
}
