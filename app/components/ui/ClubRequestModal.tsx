"use client";

import { useState } from "react";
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
import clientFetcher from "@/lib/clientFetcher";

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

interface ClubRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ClubRequestModal({ isOpen, onClose }: ClubRequestModalProps) {
  const [leagueName, setLeagueName] = useState("");
  const [clubName, setClubName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const resetAndClose = () => {
    setLeagueName("");
    setClubName("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leagueName.trim() || !clubName.trim()) {
      Toast.fire({ icon: "error", title: "Please fill in both fields" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await clientFetcher<{ status: string; message: string }>(
        `${DOMAIN}/api/user/request_club`,
        "POST",
        { leagueName: leagueName.trim(), clubName: clubName.trim() }
      );
      Toast.fire({ icon: "success", title: res.message || "Request sent!" });
      resetAndClose();
    } catch (err) {
      console.error("Failed to submit club request:", err);
      Toast.fire({ icon: "error", title: "Failed to send request. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && resetAndClose()}>
      <DialogContent className="max-w-md w-[92vw] sm:w-full">
        <DialogHeader>
          <DialogTitle>Request a club</DialogTitle>
          <DialogDescription>
            Tell us the league and club and our team will add it.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="leagueName" className="text-sm font-medium">
              League name
            </label>
            <Input
              id="leagueName"
              placeholder="e.g. Premier League"
              value={leagueName}
              onChange={(e) => setLeagueName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="clubName" className="text-sm font-medium">
              Club name
            </label>
            <Input
              id="clubName"
              placeholder="e.g. Arsenal"
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Sending..." : "Send request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
