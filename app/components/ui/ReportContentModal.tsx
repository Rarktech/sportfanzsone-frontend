"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { Button } from "@/app/components/ui/button";
import Swal from "sweetalert2";

const REPORT_CATEGORIES: { value: string; label: string }[] = [
  { value: "spam", label: "Spam" },
  { value: "harassment", label: "Harassment/Bullying" },
  { value: "hate_speech", label: "Hate Speech" },
  { value: "inappropriate_content", label: "Inappropriate/Explicit Content" },
  { value: "misinformation", label: "Misinformation" },
  { value: "other", label: "Other" },
];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetType: "post" | "comment";
  targetId: string;
  onSuccess?: () => void;
};

const ReportContentModal = ({
  open,
  onOpenChange,
  targetType,
  targetId,
  onSuccess,
}: Props) => {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const resetForm = () => {
    setCategory("");
    setDescription("");
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) resetForm();
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!category) {
      Toast.fire({ icon: "error", title: "Please select a reason" });
      return;
    }

    if (category === "other" && !description.trim()) {
      Toast.fire({
        icon: "error",
        title: "Please describe the issue when selecting 'Other'",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/report_content`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetType,
            targetId,
            category,
            description: description.trim() || undefined,
          }),
        }
      );

      const data = await res.json();

      if (res.ok && data.status === "success") {
        Toast.fire({
          icon: "success",
          title: "Report submitted. Thanks for helping keep the community safe.",
        });
        resetForm();
        onOpenChange(false);
        onSuccess?.();
      } else if (data.action === "alreadyReported") {
        Toast.fire({ icon: "info", title: "You've already reported this content" });
        onOpenChange(false);
      } else {
        Toast.fire({
          icon: "error",
          title: data.message || "Failed to submit report",
        });
      }
    } catch (err: any) {
      Toast.fire({
        icon: "error",
        title: err?.message || "Failed to submit report",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[420px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Report {targetType === "post" ? "Post" : "Comment"}</DialogTitle>
            <DialogDescription>
              Your report is confidential — the author won&apos;t know who reported them.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a reason" />
              </SelectTrigger>
              <SelectContent>
                {REPORT_CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Textarea
              className="mt-3"
              placeholder={
                category === "other"
                  ? "Please describe the issue (required)"
                  : "Additional details (optional)"
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Report"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReportContentModal;
