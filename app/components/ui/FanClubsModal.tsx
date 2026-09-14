"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Swal from "sweetalert2";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Club } from "@/types";
import clientFetcher from "@/lib/clientFetcher";
import { FiSearch } from "react-icons/fi";
import ClubRequestModal from "@/app/components/ui/ClubRequestModal";

const DOMAIN = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";

const Toast = Swal.mixin({
  toast: true,
  position: "bottom-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

interface FanClubsModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Onboarding mode shows a "Skip for now" button that persists the skip and closes. */
  isOnboarding?: boolean;
  /** Fires whenever a club's fanned status changes, so a parent (e.g. the cover banner) can stay in sync without refetching. */
  onFanChange?: (club: Club, fanned: boolean) => void;
}

export default function FanClubsModal({
  isOpen,
  onClose,
  isOnboarding = false,
  onFanChange,
}: FanClubsModalProps) {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [fannedIds, setFannedIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [skipping, setSkipping] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [clubsRes, fannedRes] = await Promise.all([
          clientFetcher<{ clubs: Club[] }>(`${DOMAIN}/api/get_clubs`),
          clientFetcher<{ clubs: Club[] }>(`${DOMAIN}/api/user/fanned_clubs`),
        ]);
        setClubs(clubsRes?.clubs || []);
        setFannedIds(new Set((fannedRes?.clubs || []).map((c) => c.id)));
      } catch (err) {
        console.error("Failed to load clubs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isOpen]);

  const filteredClubs = useMemo(() => {
    return clubs
      .filter((club) => club.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [clubs, searchTerm]);

  const handleToggleFan = async (club: Club) => {
    setTogglingId(club.id);
    try {
      const res = await clientFetcher<{ status: string; message: string; fanned: boolean }>(
        `${DOMAIN}/api/user/toggle_fan_club/${club.id}`,
        "POST"
      );

      setFannedIds((prev) => {
        const next = new Set(prev);
        if (res.fanned) next.add(club.id);
        else next.delete(club.id);
        return next;
      });

      onFanChange?.(club, res.fanned);
      Toast.fire({ icon: "success", title: res.message || "Success!" });
    } catch (err) {
      console.error("Failed to toggle fan status:", err);
      Toast.fire({ icon: "error", title: "Failed to update. Please try again." });
    } finally {
      setTogglingId(null);
    }
  };

  const handleSkip = async () => {
    setSkipping(true);
    try {
      await clientFetcher(`${DOMAIN}/api/user/skip_club_prompt`, "POST");
    } catch (err) {
      console.error("Failed to skip club prompt:", err);
    } finally {
      setSkipping(false);
      onClose();
    }
  };

  const handleCantFindClub = () => {
    onClose();
    setShowRequestModal(true);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-md w-[92vw] sm:w-full max-h-[85vh] flex flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle>Fan the clubs you support</DialogTitle>
            <DialogDescription>
              Pick the clubs you&apos;re a fan of. You can change this anytime.
            </DialogDescription>
          </DialogHeader>

          <div className="relative flex-shrink-0">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search clubs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex-1 overflow-y-auto max-h-[50vh] space-y-1 pr-1">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : filteredClubs.length > 0 ? (
              filteredClubs.map((club) => {
                const isFanned = fannedIds.has(club.id);
                return (
                  <div
                    key={club.id}
                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Image
                        src={club.logo}
                        width={36}
                        height={36}
                        alt={club.name}
                        className="h-9 w-9 object-cover rounded-full flex-shrink-0"
                      />
                      <span className="text-sm font-medium truncate">{club.name}</span>
                    </div>
                    <Button
                      size="sm"
                      variant={isFanned ? "outline" : "default"}
                      disabled={togglingId === club.id}
                      onClick={() => handleToggleFan(club)}
                      className="flex-shrink-0"
                    >
                      {togglingId === club.id ? "..." : isFanned ? "Unfan" : "Fan"}
                    </Button>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-500 text-sm">
                {searchTerm ? "No clubs found" : "No clubs available"}
              </div>
            )}
          </div>

          <div className="text-center text-sm text-gray-500 pt-2 border-t flex-shrink-0">
            Can&apos;t find your club?{" "}
            <button
              type="button"
              onClick={handleCantFindClub}
              className="text-primary font-medium hover:underline cursor-pointer"
            >
              Add it here
            </button>
          </div>

          {isOnboarding && (
            <DialogFooter className="flex-shrink-0">
              <Button variant="ghost" onClick={handleSkip} disabled={skipping}>
                {skipping ? "Skipping..." : "Skip for now"}
              </Button>
              <Button onClick={onClose}>Done</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      <ClubRequestModal
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
      />
    </>
  );
}
